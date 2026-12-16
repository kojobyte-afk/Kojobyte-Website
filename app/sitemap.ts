import type { MetadataRoute } from "next";
import { getDivisions } from "@/lib/data/divisions";
import { getProducts } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/settings";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [siteSettings, divisions, products] = await Promise.all([getSiteSettings(), getDivisions(), getProducts()]);
  const base = siteSettings.siteUrl;
  const staticRoutes = ["", "/about", "/businesses", "/innovation", "/contact", "/privacy-policy", "/terms"];
  // News and Careers are added here only when switched on (Phase 9).
  return [
    ...staticRoutes.map((r) => ({ url: `${base}${r}` })),
    ...divisions.map((d) => ({ url: `${base}/businesses/${d.slug}` })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}` })),
  ];
}
