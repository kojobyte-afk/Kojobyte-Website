import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/settings";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

export async function generateStaticParams() {
  return (await getProducts()).map((x) => ({ slug: x.slug }));
}

export const alt = "KOJOBYTE product";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, siteSettings] = await Promise.all([getProduct(slug), getSiteSettings()]);
  if (!product) notFound();
  const eyebrow = product.status === "Active" ? product.divisionName : `${product.divisionName} · ${product.status}`;
  return renderOgImage({
    eyebrow,
    title: product.name,
    subtitle: product.shortDescription,
    domain: new URL(siteSettings.siteUrl).host,
  });
}
