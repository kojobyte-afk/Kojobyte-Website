import Link from "next/link";
import { cacheLife } from "next/cache";
import { getSiteSettings } from "@/lib/data/settings";
import { getDivisions, divisionHref } from "@/lib/data/divisions";
import { getProducts, productHref } from "@/lib/data/products";
import { Container } from "@/components/ui/container";
import { OPEN_VACANCY_COUNT, PUBLISHED_NEWS_COUNT } from "@/lib/data/navigation";
import { Logo } from "./logo";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="text-xs font-semibold tracking-[0.16em] text-white uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-on-dark-muted transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function Footer() {
  const [year, siteSettings, divisionList, productList] = await Promise.all([
    currentYear(),
    getSiteSettings(),
    getDivisions(),
    getProducts(),
  ]);
  const company = [
    { label: "About", href: "/about" },
    { label: "Innovation", href: "/innovation" },
    ...(siteSettings.showNews && PUBLISHED_NEWS_COUNT > 0 ? [{ label: "News", href: "/news" }] : []),
    ...(siteSettings.showCareers && OPEN_VACANCY_COUNT > 0 ? [{ label: "Careers", href: "/careers" }] : []),
    { label: "Contact", href: "/contact" },
  ];
  const businesses = divisionList.map((d) => ({ label: d.name, href: divisionHref(d.slug) }));
  const products = productList.map((p) => ({ label: p.name, href: productHref(p.slug) }));

  return (
    <footer className="on-dark bg-navy text-white">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-sm">
            <Logo onDark />
            <p className="mt-6 text-sm leading-relaxed text-on-dark-muted">{siteSettings.footerDescription}</p>
            <address className="mt-6 space-y-1.5 text-sm text-on-dark-muted not-italic">
              <p>
                {siteSettings.address.city}, {siteSettings.address.country}
              </p>
              {siteSettings.phone ? (
                <p>
                  <a href={siteSettings.phoneHref} className="hover:text-white">
                    {siteSettings.phone}
                  </a>
                </p>
              ) : null}
              {siteSettings.email ? (
                <p>
                  <a href={`mailto:${siteSettings.email}`} className="hover:text-white">
                    {siteSettings.email}
                  </a>
                </p>
              ) : null}
            </address>
            {siteSettings.socialLinks.length ? (
              <ul className="mt-6 flex flex-wrap gap-4">
                {siteSettings.socialLinks.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sm text-on-dark-muted hover:text-white">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <FooterColumn title="Company" links={company} />
          <FooterColumn title="Businesses" links={businesses} />
          <FooterColumn title="Products" links={products} />
        </div>
        <div className="mt-14 flex flex-col gap-4 border-t border-white/15 pt-8 text-sm text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} KOJOBYTE Technologies. All Rights Reserved.</p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}
