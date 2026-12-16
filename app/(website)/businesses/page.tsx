import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { getDivisions } from "@/lib/data/divisions";
import { getProducts } from "@/lib/data/products";
import { DivisionCard } from "@/components/businesses/division-card";
import { PageHero } from "@/components/sections/page-hero";
import { ContactBanner } from "@/components/sections/contact-banner";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Our Businesses",
    description: "KOJOBYTE Technologies operates three business divisions: Education, Mobility & Transportation, and Business Technology.",
    path: "/businesses",
  });
}

export default async function BusinessesPage() {
  const [divisions, products] = await Promise.all([getDivisions(), getProducts()]);
  return (
    <>
      <PageHero
        eyebrow="Our Businesses"
        title="Three divisions, one purpose"
        description={`KOJOBYTE Technologies is the parent brand for ${divisions.length} business divisions and ${products.length} products, each focused on practical technology for the people it serves.`}
      />
      <Section labelledBy="divisions-list-title">
        <h2 id="divisions-list-title" className="sr-only">
          Business divisions
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {divisions.map((d, i) => (
            <Reveal key={d.slug} delay={i * 0.06}>
              <DivisionCard division={d} />
            </Reveal>
          ))}
        </div>
        <div className="mt-16 overflow-hidden rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="border-b border-border px-6 py-4 text-left font-heading text-base font-bold text-text">
              Products by division
            </caption>
            <thead className="bg-background text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-6 py-3 font-semibold">Division</th>
                <th scope="col" className="px-6 py-3 font-semibold">Products</th>
              </tr>
            </thead>
            <tbody>
              {divisions.map((d) => (
                <tr key={d.slug} className="border-t border-border align-top">
                  <th scope="row" className="px-6 py-4 font-semibold text-text">
                    {d.number} {d.name}
                  </th>
                  <td className="px-6 py-4 text-muted">
                    {products
                      .filter((p) => p.divisionSlug === d.slug)
                      .map((p) => p.name)
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <ContactBanner />
    </>
  );
}
