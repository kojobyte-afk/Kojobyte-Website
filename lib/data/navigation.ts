import { getSiteContent } from "@/lib/content/queries";
import { divisionHref } from "./divisions";

/**
 * News and Careers appear only when switched on AND they have published
 * content. Their tables arrive in Phase 9, so until then they stay hidden.
 */
export const PUBLISHED_NEWS_COUNT = 0;
export const OPEN_VACANCY_COUNT = 0;

export type NavItem = { label: string; href: string; children?: { label: string; href: string; description?: string }[] };

export type MainNav = { items: NavItem[]; logo: import("@/types").MediaImage | null; companyName: string };

export async function getMainNav(): Promise<MainNav> {
  const { settings, divisions } = await getSiteContent();
  const items: NavItem[] = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    {
      label: "Our Businesses",
      href: "/businesses",
      children: divisions.map((d) => ({
        label: d.name,
        href: divisionHref(d.slug),
        description: d.description,
      })),
    },
    { label: "Innovation", href: "/innovation" },
  ];
  // Hidden at launch; switched on from site settings (Phase 9).
  if (settings.showNews && PUBLISHED_NEWS_COUNT > 0) items.push({ label: "News", href: "/news" });
  if (settings.showCareers && OPEN_VACANCY_COUNT > 0) items.push({ label: "Careers", href: "/careers" });
  items.push({ label: "Contact", href: "/contact" });
  return { items, logo: settings.logo, companyName: settings.companyName };
}
