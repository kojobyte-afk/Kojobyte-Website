import "server-only";
import { publicMediaUrl } from "@/lib/supabase/env";
import { parseVideoUrl } from "@/lib/utils/video";
import type { createSessionClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createSessionClient>>;

export type MediaOption = {
  id: string;
  kind: "image" | "video";
  label: string;
  /** URL for previews (image itself, or the video's cover / YouTube thumbnail). */
  previewUrl: string | null;
  /** Full URL of the file or link. */
  url: string | null;
};

type Row = {
  id: string;
  kind: "image" | "video";
  file_name: string;
  title: string | null;
  alt_text: string | null;
  storage_path: string | null;
  external_url: string | null;
  cover: { storage_path: string | null; external_url: string | null } | null;
};

export function mediaUrl(row: { storage_path: string | null; external_url: string | null } | null): string | null {
  if (!row) return null;
  return row.storage_path ? publicMediaUrl(row.storage_path) : row.external_url;
}

export async function getMediaOptions(supabase: Client): Promise<MediaOption[]> {
  const { data, error } = await supabase
    .from("media")
    .select("id, kind, file_name, title, alt_text, storage_path, external_url, cover:media!cover_image_id(storage_path, external_url)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as unknown as Row[]).map((m) => {
    const url = mediaUrl(m);
    let previewUrl = m.kind === "image" ? url : mediaUrl(m.cover);
    if (!previewUrl && m.kind === "video" && url) {
      const src = parseVideoUrl(url);
      if (src?.type === "youtube") previewUrl = src.thumbnail;
    }
    return {
      id: m.id,
      kind: m.kind,
      label: m.kind === "video" ? m.title || m.file_name : m.alt_text || m.file_name,
      previewUrl,
      url,
    };
  });
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Where a media item is used (any content, published or not). */
export async function mediaUsage(
  supabase: Client,
  id: string,
): Promise<string[]> {
  const [slots, divisions, products, gallery, covers, settings] = await Promise.all([
    supabase.from("homepage_media").select("slot").eq("media_id", id),
    supabase.from("business_divisions").select("name").eq("image_id", id),
    supabase.from("products").select("name").or(`logo_id.eq.${id},screenshot_id.eq.${id},video_id.eq.${id}`),
    supabase.from("product_gallery").select("product:products(name)").eq("media_id", id),
    supabase.from("media").select("title").eq("cover_image_id", id),
    supabase.from("site_settings").select("key").in("key", ["logo", "favicon"]).eq("value->>media_id", id),
  ]);
  return [
    ...(slots.data ?? []).map((s) => `Homepage: ${s.slot}`),
    ...(divisions.data ?? []).map((d) => `Division: ${d.name}`),
    ...(products.data ?? []).map((p) => `Product: ${p.name}`),
    ...((gallery.data ?? []) as unknown as { product: { name: string } | null }[]).map((g) => `Gallery: ${g.product?.name ?? ""}`),
    ...(covers.data ?? []).map((c) => `Cover of video: ${c.title}`),
    ...(settings.data ?? []).map((s) => `Site ${s.key}`),
  ];
}

