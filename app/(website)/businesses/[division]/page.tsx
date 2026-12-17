import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { notFound } from "next/navigation";
import { getDivision, getDivisions } from "@/lib/data/divisions";
import { getProduct, getProductsByDivision } from "@/lib/data/products";
import { ProductCard } from "@/components/products/product-card";
import { ImageSlot } from "@/components/media/image-slot";
import { PageHero } from "@/components/sections/page-hero";
import { ContactBanner } from "@/components/sections/contact-banner";
import { InfoCard } from "@/components/sections/info-card";
import { ContactForm } from "@/components/forms/contact-form";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { Reveal } from "@/components/ui/reveal";
import { showMediaPlaceholders } from "@/lib/data/media";
import { getSiteSettings } from "@/lib/data/settings";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo/structured-data";

// Whole page depends on the slug; each URL is prerendered and prefetched on its own.
export const instant = false;

export async function generateStaticParams() {
  return (await getDivisions()).map((d) => ({ division: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/businesses/[division]">): Promise<Metadata> {
  const { division: slug } = await params;
  const division = await getDivision(slug);
  if (!division) return {};
  return pageMetadata({ title: division.name, description: division.description, path: `/businesses/${division.slug}`, ownImage: true });
}

export default async function DivisionPage({ params }: PageProps<"/businesses/[division]">) {
  const { division: slug } = await params;
  const division = await getDivision(slug);
  if (!division) notFound();

  const products = await getProductsByDivision(division.slug);
  const isBusinessTech = division.slug === "business-technology";
  const nexus = isBusinessTech ? await getProduct("kojobyte-nexus") : undefined;
  const ride = division.slug === "mobility" ? await getProduct("kojobyte-ride") : undefined;
  const showImage = Boolean(division.image) || showMediaPlaceholders;
  const siteSettings = await getSiteSettings();
  const breadcrumbs = breadcrumbJsonLd(siteSettings, [
    { name: "Home", path: "/" },
    { name: "Our Businesses", path: "/businesses" },
    { name: division.name, path: `/businesses/${division.slug}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }} />
      <PageHero
        eyebrow={`Division ${division.number}`}
        title={division.name}
        description={division.heroLine}
        actions={
          ride?.externalUrl ? (
            <ButtonLink href={ride.externalUrl} variant="on-dark" external>
              Visit KOJOBYTE Ride
            </ButtonLink>
          ) : undefined
        }
        aside={
          showImage ? (
            <ImageSlot
              media={division.image}
              slot={`division image · ${division.slug}`}
              ratio="16 / 10"
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          ) : undefined
        }
      />

      {isBusinessTech ? (
        <div className="border-b border-accent/20 bg-accent/5">
          <p className="mx-auto max-w-7xl px-5 py-4 text-center text-sm font-bold tracking-[0.16em] text-accent uppercase sm:px-8">
            KOJOBYTE Nexus — Under Development
          </p>
        </div>
      ) : null}

      <Section tone="surface" labelledBy="division-intro-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal>
            <SectionHeading id="division-intro-title" eyebrow="Introduction" title={`About ${division.name}`} />
          </Reveal>
          <Reveal delay={0.08} className="space-y-5 text-lg leading-relaxed text-muted">
            {division.introduction.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
        </div>
      </Section>

      <Section labelledBy="division-products-title">
        <Reveal>
          <SectionHeading
            id="division-products-title"
            eyebrow="Products"
            title={products.length === 1 ? "Our product" : "Our products"}
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="surface" labelledBy="division-focus-title">
        <Reveal>
          <SectionHeading
            id="division-focus-title"
            eyebrow={isBusinessTech ? "The problems we target" : "Areas of focus"}
            title={isBusinessTech ? "Business problems Nexus is designed to address" : "Where we focus"}
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {division.areasOfFocus.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.06}>
              <InfoCard title={a.title}>{a.description}</InfoCard>
            </Reveal>
          ))}
        </div>
      </Section>

      {nexus ? (
        <>
          <Section labelledBy="nexus-planned-title">
            <Reveal>
              <SectionHeading
                id="nexus-planned-title"
                eyebrow="Planned capabilities"
                title="What KOJOBYTE Nexus is being built to do"
                description="These capabilities are planned and are not yet available."
              />
            </Reveal>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nexus.features.map((f) => (
                <li key={f.title} className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface p-6">
                  <div>
                    <h3 className="font-heading text-base font-bold text-text">{f.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.description}</p>
                  </div>
                  <StatusBadge status="Planned" />
                </li>
              ))}
            </ul>
          </Section>
          <Section tone="surface" id="early-access" labelledBy="early-access-title" className="scroll-mt-20">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
              <Reveal>
                <SectionHeading
                  id="early-access-title"
                  eyebrow="Early access"
                  title="Register your interest in KOJOBYTE Nexus"
                  description="Tell us about your business and what you would like Nexus to help with. We will contact you when early access is available."
                />
              </Reveal>
              <Reveal delay={0.08}>
                <ContactForm
                  defaultCategory="Business Technology"
                  lockCategory
                  defaultSubject="KOJOBYTE Nexus early access"
                  submitLabel="Request early access"
                />
              </Reveal>
            </div>
          </Section>
        </>
      ) : null}

      <ContactBanner />
    </>
  );
}
