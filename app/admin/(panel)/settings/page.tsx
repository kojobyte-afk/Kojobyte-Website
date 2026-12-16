import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { saveSettings } from "@/app/admin/actions/admin";
import { SettingsForm, type SettingsValues } from "@/components/admin/misc-forms";
import { AdminPageHeader, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Settings" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

type Obj = Record<string, unknown>;
const s = (o: Obj | undefined, k: string) => (typeof o?.[k] === "string" ? (o[k] as string) : "");

export default async function SettingsPage() {
  const { supabase } = await requireAdminPage("content");
  const [{ data }, media] = await Promise.all([supabase.from("site_settings").select("key, value"), getMediaOptions(supabase)]);
  const map = new Map((data ?? []).map((r) => [r.key, r.value as unknown]));
  const obj = (k: string) => (map.get(k) && typeof map.get(k) === "object" ? (map.get(k) as Obj) : undefined);
  const company = obj("company");
  const contact = obj("contact");
  const seo = obj("seo");
  const social = map.get("social_links");

  const values: SettingsValues = {
    company_name: s(company, "name"),
    tagline: s(company, "tagline"),
    company_description: s(company, "description"),
    city: s(contact, "city"),
    country: s(contact, "country"),
    phone: s(contact, "phone"),
    phone_e164: s(contact, "phone_e164"),
    email: s(contact, "email"),
    social_links: Array.isArray(social) ? (social as { label: string; url: string }[]) : [],
    site_url: s(seo, "site_url"),
    seo_description: s(seo, "description"),
    footer_description: s(obj("footer"), "description"),
    logo_id: s(obj("logo"), "media_id") || null,
    favicon_id: s(obj("favicon"), "media_id") || null,
    privacy_policy: typeof map.get("privacy_policy") === "string" ? (map.get("privacy_policy") as string) : "",
    terms: typeof map.get("terms") === "string" ? (map.get("terms") as string) : "",
    show_news: map.get("show_news") === true,
    show_careers: map.get("show_careers") === true,
  };

  return (
    <>
      <AdminPageHeader title="Settings" description="Company details, contact information, SEO defaults and legal pages." />
      <Panel className="max-w-4xl">
        <SettingsForm action={saveSettings} values={values} media={media} />
      </Panel>
    </>
  );
}
