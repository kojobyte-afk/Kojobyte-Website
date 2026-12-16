import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/settings";

/**
 * Title, description, canonical URL and social (Open Graph / X) tags for one page.
 * Next.js replaces `openGraph` as a whole per page, so every page sets all of it.
 * Share images come from the opengraph-image files (app/ and the product/division routes).
 */
export async function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Use the title as-is (homepage), without the "| KOJOBYTE Technologies" suffix. */
  absoluteTitle?: boolean;
}): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  const socialTitle = absoluteTitle ? title : `${title} | ${siteSettings.companyName}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteSettings.companyName,
      locale: "en_GH",
      url: path,
      title: socialTitle,
      description,
    },
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}
