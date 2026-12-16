import { notFound } from "next/navigation";
import { getDivision, getDivisions } from "@/lib/data/divisions";
import { getSiteSettings } from "@/lib/data/settings";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

export async function generateStaticParams() {
  return (await getDivisions()).map((x) => ({ division: x.slug }));
}

export const alt = "KOJOBYTE business division";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ division: string }> }) {
  const { division: slug } = await params;
  const [division, siteSettings] = await Promise.all([getDivision(slug), getSiteSettings()]);
  if (!division) notFound();
  return renderOgImage({
    eyebrow: `Division ${division.number}`,
    title: division.name,
    subtitle: division.description,
    domain: new URL(siteSettings.siteUrl).host,
  });
}
