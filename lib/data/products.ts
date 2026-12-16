import type { DivisionSlug, Product } from "@/types";
import { getSiteContent } from "@/lib/content/queries";

/** Published products, in display order (from Supabase). */
export async function getProducts(): Promise<Product[]> {
  return (await getSiteContent()).products;
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getProductsByDivision(divisionSlug: DivisionSlug): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.divisionSlug === divisionSlug);
}

export function productHref(slug: string): string {
  return `/products/${slug}`;
}

/** Display domain for an external link, e.g. "books.kojobyte.com". */
export function productDomain(product: Product): string | null {
  if (!product.externalUrl) return null;
  try {
    return new URL(product.externalUrl).hostname;
  } catch {
    return null;
  }
}

export const EARLY_ACCESS_HREF = "/businesses/business-technology#early-access";
