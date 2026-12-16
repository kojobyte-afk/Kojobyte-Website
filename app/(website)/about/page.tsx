import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { coreValues, mission, vision } from "@/lib/data/company";
import { getSiteSettings } from "@/lib/data/settings";
import { getDivisions } from "@/lib/data/divisions";
import { getProducts } from "@/lib/data/products";
import { PageHero } from "@/components/sections/page-hero";
import { ContactBanner } from "@/components/sections/contact-banner";
import { InfoCard } from "@/components/sections/info-card";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  return pageMetadata({ title: "About KOJOBYTE", description: siteSettings.companyDescription, path: "/about" });
}

const approach = [
  {
    title: "Start from real problems",
    description: "We begin with the everyday challenges of learners, teachers, schools, parents and businesses.",
  },
  {
    title: "Build practical solutions",
    description: "We design products that are simple to adopt and useful from the first day.",
  },
  {
    title: "Operate what we build",
    description: "We run our own platforms, so we stay close to the people who use them and keep improving them.",
  },
];

export default async function AboutPage() {
  const [siteSettings, divisions, products] = await Promise.all([getSiteSettings(), getDivisions(), getProducts()]);
  return (
    <>
      <PageHero
        eyebrow="About KOJOBYTE"
        title="Technology with Purpose. Innovation with Impact."
        description={siteSettings.companyDescription}
      />

      <Section tone="surface" labelledBy="overview-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal>
            <SectionHeading id="overview-title" eyebrow="Company overview" title="Who we are" />
          </Reveal>
          <Reveal delay={0.08} className="space-y-5 text-lg leading-relaxed text-muted">
            <p>
              KOJOBYTE Technologies is based in Accra, Ghana. We are the parent brand for three business divisions:{" "}
              {divisions
                .map((d) => d.name)
                .join(", ")
                .replace(/, ([^,]*)$/, " and $1")}
              .
            </p>
            <p>
              Across these divisions we build and operate {products.length} products:{" "}
              {products
                .map((p) => (p.status === "Under Development" ? `${p.name} (under development)` : p.name))
                .join(", ")
                .replace(/, ([^,]*)$/, " and $1")}
              .
            </p>
            <ButtonLink href="/businesses" variant="outline" arrow>
              Explore our businesses
            </ButtonLink>
          </Reveal>
        </div>
      </Section>

      <Section labelledBy="mission-title">
        <h2 id="mission-title" className="sr-only">Mission and vision</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-xl bg-primary p-10 text-white on-dark">
              <p className="text-xs font-semibold tracking-[0.18em] text-on-dark-muted uppercase">Our mission</p>
              <p className="mt-5 font-heading text-2xl leading-snug font-bold">{mission}</p>
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="h-full rounded-xl bg-navy p-10 text-white on-dark">
              <p className="text-xs font-semibold tracking-[0.18em] text-on-dark-muted uppercase">Our vision</p>
              <p className="mt-5 font-heading text-2xl leading-snug font-bold">{vision}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="surface" labelledBy="values-title">
        <Reveal>
          <SectionHeading id="values-title" eyebrow="Core values" title="What we stand for" />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coreValues.map((v, i) => (
            <Reveal key={v.title} delay={(i % 3) * 0.06}>
              <InfoCard title={v.title} label={`0${i + 1}`}>
                {v.description}
              </InfoCard>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section labelledBy="approach-title">
        <Reveal>
          <SectionHeading id="approach-title" eyebrow="Our approach" title="How we work" />
        </Reveal>
        <ol className="mt-12 grid gap-6 lg:grid-cols-3">
          {approach.map((a, i) => (
            <li key={a.title}>
              <Reveal delay={i * 0.06}>
                <InfoCard title={a.title} label={`Step ${i + 1}`}>
                  {a.description}
                </InfoCard>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      {/* Leadership section: managed in the CMS (Phase 7). Hidden while empty — no fictional people. */}

      <ContactBanner />
    </>
  );
}
