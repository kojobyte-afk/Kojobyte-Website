import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/settings";

/**
 * Title, description, canonical URL and social (Open Graph / X) tags for one page.
 * Next.js replaces `openGraph` as a whole per page, so every page sets all of it.
 * Share images come from the opengraph-image files. Pages with their own image file
 * (products, divisions) pass `ownImage: true`; every other page names the site-wide
 * image explicitly, because a page's `openGraph` replaces the inherited one, images included.
 */
const SITE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, type: "image/png" };

export async function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  ownImage = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Use the title as-is (homepage), without the "| KOJOBYTE Technologies" suffix. */
  absoluteTitle?: boolean;
  /** The route has its own opengraph-image file; leave `images` out so it is used. */
  ownImage?: boolean;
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
      ...(ownImage ? {} : { images: [{ ...SITE_IMAGE, alt: socialTitle }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      ...(ownImage ? {} : { images: [SITE_IMAGE.url] }),
    },
  };
}
