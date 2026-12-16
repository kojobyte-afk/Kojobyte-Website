import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { publicMediaUrl } from "@/lib/supabase/env";
import {
  HOMEPAGE_SLOTS,
  type Division,
  type HomepageSlot,
  type Media,
  type MediaImage,
  type MediaVideo,
  type Product,
  type SiteContent,
  type SiteSettings,
} from "@/types";
import type { DivisionRow, HomepageSlotRow, MediaRow, ProductRow, SettingRow } from "./rows";

/** Cache tag for all public website content. The admin revalidates it after every change (Phase 7). */
export const CONTENT_TAG = "site-content";

const MEDIA_COLS = "id, kind, storage_path, external_url, alt_text, title";
const MEDIA_WITH_COVER = `${MEDIA_COLS}, cover:media!cover_image_id(${MEDIA_COLS})`;

/**
 * Loads all public content in one round of queries, as the anonymous role, so
 * Row Level Security decides what visitors can see. Cached and shared between
 * requests; invalidated with the CONTENT_TAG cache tag.
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");

  const sb = createPublicClient();
  const [settingsRes, divisionsRes, productsRes, slotsRes] = await Promise.all([
    sb.from("site_settings").select("key, value"),
    sb
      .from("business_divisions")
      .select(
        `id, name, slug, number, description, hero_line, introduction, areas_of_focus, display_order, is_published, image:media!image_id(${MEDIA_COLS})`,
      )
      .eq("is_published", true)
      .order("display_order"),
    sb
      .from("products")
      .select(
        `id, name, slug, short_description, full_description, external_url, status, display_order, is_published,
         division:business_divisions!inner(slug, name),
         features:product_features(title, description, is_planned, display_order),
         logo:media!logo_id(${MEDIA_COLS}),
         screenshot:media!screenshot_id(${MEDIA_COLS}),
         video:media!video_id(${MEDIA_WITH_COVER}),
         gallery:product_gallery(display_order, media:media!media_id(${MEDIA_COLS}))`,
      )
      .eq("is_published", true)
      .order("display_order"),
    sb.from("homepage_media").select(`slot, media:media!media_id(${MEDIA_WITH_COVER})`),
  ]);

  for (const res of [settingsRes, divisionsRes, productsRes, slotsRes]) {
    if (res.error) throw new Error(`Failed to load site content: ${res.error.message}`);
  }

  // Logo and favicon are media referenced from settings.
  const settingRows = settingsRes.data as SettingRow[];
  const mediaIdOf = (key: string) => {
    const v = settingRows.find((r) => r.key === key)?.value as { media_id?: unknown } | null | undefined;
    return typeof v?.media_id === "string" ? v.media_id : null;
  };
  const brandIds = [mediaIdOf("logo"), mediaIdOf("favicon")].filter((v): v is string => Boolean(v));
  const brandMedia = new Map<string, MediaRow>();
  if (brandIds.length) {
    const { data, error } = await sb.from("media").select(MEDIA_COLS).in("id", brandIds);
    if (error) throw new Error(`Failed to load site content: ${error.message}`);
    for (const m of data as unknown as MediaRow[]) brandMedia.set(m.id, m);
  }
  const logoId = mediaIdOf("logo");
  const faviconId = mediaIdOf("favicon");

  const divisions = (divisionsRes.data as unknown as DivisionRow[]).map(toDivision);
  const publishedSlugs = new Set(divisions.map((d) => d.slug));
  const products = (productsRes.data as unknown as ProductRow[])
    .map(toProduct)
    .filter((p) => publishedSlugs.has(p.divisionSlug));

  const homepageMedia = Object.fromEntries(HOMEPAGE_SLOTS.map((s) => [s, null])) as Record<HomepageSlot, Media | null>;
  for (const row of slotsRes.data as unknown as HomepageSlotRow[]) {
    if ((HOMEPAGE_SLOTS as readonly string[]).includes(row.slot)) {
      homepageMedia[row.slot as HomepageSlot] = toMedia(row.media);
    }
  }

  return {
    settings: {
      ...toSettings(settingRows),
      logo: logoId ? toImage(brandMedia.get(logoId)) : null,
      faviconUrl: faviconId ? (toImage(brandMedia.get(faviconId))?.src ?? null) : null,
    },
    divisions,
    products,
    homepageMedia,
  };
}

// ---------------------------------------------------------------------------
// Mapping
// ---------------------------------------------------------------------------

function mediaSrc(row: MediaRow): string | null {
  if (row.storage_path) return publicMediaUrl(row.storage_path);
  return row.external_url;
}

export function toImage(row: MediaRow | null | undefined): MediaImage | null {
  if (!row || row.kind !== "image") return null;
  const src = mediaSrc(row);
  if (!src) return null;
  return { kind: "image", src, alt: row.alt_text ?? "" };
}

export function toVideo(row: MediaRow | null | undefined): MediaVideo | null {
  if (!row || row.kind !== "video") return null;
  const url = mediaSrc(row);
  if (!url) return null;
  return { kind: "video", url, title: row.title ?? "KOJOBYTE", cover: toImage(row.cover) };
}

function toMedia(row: MediaRow | null): Media | null {
  return toImage(row) ?? toVideo(row);
}

function toDivision(row: DivisionRow): Division {
  return {
    slug: row.slug,
    number: row.number,
    name: row.name,
    description: row.description,
    heroLine: row.hero_line,
    introduction: row.introduction ?? [],
    areasOfFocus: Array.isArray(row.areas_of_focus) ? row.areas_of_focus : [],
    image: toImage(row.image),
    displayOrder: row.display_order,
    isPublished: row.is_published,
  };
}

function toProduct(row: ProductRow): Product {
  const byOrder = (a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order;
  return {
    slug: row.slug,
    name: row.name,
    divisionSlug: row.division?.slug ?? "",
    divisionName: row.division?.name ?? "",
    shortDescription: row.short_description,
    overview: row.full_description
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    status: row.status,
    externalUrl: row.external_url?.trim() || null,
    features: [...(row.features ?? [])]
      .sort(byOrder)
      .map((f) => ({ title: f.title, description: f.description, isPlanned: f.is_planned })),
    logo: toImage(row.logo),
    screenshot: toImage(row.screenshot),
    gallery: [...(row.gallery ?? [])]
      .sort(byOrder)
      .map((g) => toImage(g.media))
      .filter((m): m is MediaImage => m !== null),
    video: toVideo(row.video),
    displayOrder: row.display_order,
    isPublished: row.is_published,
  };
}

type Json = Record<string, unknown>;

function str(obj: Json | undefined, key: string): string | null {
  const v = obj?.[key];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function toSettings(rows: SettingRow[]): Omit<SiteSettings, "logo" | "faviconUrl"> {
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const obj = (key: string) => {
    const v = map.get(key);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : undefined;
  };
  const company = obj("company");
  const contact = obj("contact");
  const seo = obj("seo");
  const footer = obj("footer");
  const social = map.get("social_links");

  const phone = str(contact, "phone") ?? "";
  const phoneE164 = str(contact, "phone_e164");
  const companyName = str(company, "name") ?? "KOJOBYTE Technologies";
  const description = str(company, "description") ?? "";

  return {
    companyName,
    shortName: str(company, "short_name") ?? "KOJOBYTE",
    tagline: str(company, "tagline") ?? "",
    siteUrl: (str(seo, "site_url") ?? "https://kojobyte.com").replace(/\/$/, ""),
    seoDescription: str(seo, "description") ?? description,
    companyDescription: description,
    footerDescription: str(footer, "description") ?? description,
    address: { city: str(contact, "city") ?? "", country: str(contact, "country") ?? "" },
    phone,
    phoneHref: phoneE164 ? `tel:${phoneE164}` : phone ? `tel:${phone.replace(/\s+/g, "")}` : "",
    email: str(contact, "email"),
    socialLinks: Array.isArray(social)
      ? social
          .filter((s): s is { label: string; url: string } =>
            Boolean(s && typeof s.label === "string" && typeof s.url === "string" && s.url.startsWith("https://")),
          )
          .map((s) => ({ label: s.label, url: s.url }))
      : [],
    showNews: map.get("show_news") === true,
    showCareers: map.get("show_careers") === true,
    privacyPolicy: typeof map.get("privacy_policy") === "string" && (map.get("privacy_policy") as string).trim() ? (map.get("privacy_policy") as string) : null,
    terms: typeof map.get("terms") === "string" && (map.get("terms") as string).trim() ? (map.get("terms") as string) : null,
  };
}
