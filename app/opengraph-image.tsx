import { getSiteSettings } from "@/lib/data/settings";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

export const alt = "KOJOBYTE Technologies";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  const siteSettings = await getSiteSettings();
  return renderOgImage({
    title: siteSettings.tagline,
    subtitle: siteSettings.companyDescription,
    domain: new URL(siteSettings.siteUrl).host,
  });
}
