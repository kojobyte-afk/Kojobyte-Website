import type { Division, DivisionSlug } from "@/types";
import { getSiteContent } from "@/lib/content/queries";

/** Published divisions, in display order (from Supabase). */
export async function getDivisions(): Promise<Division[]> {
  return (await getSiteContent()).divisions;
}

export async function getDivision(slug: string): Promise<Division | undefined> {
  return (await getDivisions()).find((d) => d.slug === slug);
}

export function divisionHref(slug: DivisionSlug): string {
  return `/businesses/${slug}`;
}
