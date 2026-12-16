import type { SiteSettings } from "@/types";
import { getSiteContent } from "@/lib/content/queries";

/** Public site settings (from the Supabase `site_settings` table). */
export async function getSiteSettings(): Promise<SiteSettings> {
  return (await getSiteContent()).settings;
}
