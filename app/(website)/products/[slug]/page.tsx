import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { divisionHref } from "@/lib/data/divisions";
import { getSiteSettings } from "@/lib/data/settings";
import { EARLY_ACCESS_HREF, getProduct, getProducts, getProductsByDivision, productDomain } from "@/lib/data/products";
import { showMediaPlaceholders } from "@/lib/data/media";
import { breadcrumbJsonLd, jsonLd, productJsonLd } from "@/lib/seo/structured-data";
import { ProductCard } from "@/components/products/product-card";
import { ImageSlot } from "@/components/media/image-slot";
import { VideoSlot } from "@/components/media/video-slot";
import { ContactBanner } from "@/components/sections/contact-banner";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CheckIcon } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { Reveal } from "@/components/ui/reveal";

// Whole page depends on the slug; each URL is prerendered and prefetched on its own.
export const instant = false;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return pageMetadata({ title: product.name, description: product.shortDescription, path: `/products/${product.slug}`, ownImage: true });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const siteSettings = await getSiteSettings();
  const domain = productDomain(product);
  const related = (await getProductsByDivision(product.divisionSlug)).filter((p) => p.slug !== product.slug);
  const underDevelopment = product.status === "Under Development";
  const planned = product.features.some((f) => f.isPlanned);
  const showGallery = product.gallery.length > 0 || product.video || showMediaPlaceholders;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productJsonLd(product, siteSettings)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbJsonLd(siteSettings, [
              { name: "Home", path: "/" },
              { name: product.divisionName, path: `/businesses/${product.divisionSlug}` },
              { name: product.name, path: `/products/${product.slug}` },
            ]),
          ),
        }}
      />

      {/* Light hero so the wine status badge stays on a light background. */}
      <section className="border-b border-border bg-surface">
        <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <Reveal>
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/businesses" className="hover:text-primary">Our Businesses</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={divisionHref(product.divisionSlug)} className="hover:text-primary">{product.divisionName}</Link>
                </li>
              </ol>
            </nav>
            <div className="mt-8 flex items-center gap-4">
              {product.logo || showMediaPlaceholders ? (
                <ImageSlot media={product.logo} slot="logo" ratio="1 / 1" className="w-16 shrink-0" sizes="64px" />
              ) : null}
              <StatusBadge status={product.status} />
            </div>
            <h1 className="mt-5 font-heading text-4xl leading-tight font-extrabold text-text sm:text-5xl">{product.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{product.shortDescription}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {product.externalUrl ? (
                <ButtonLink href={product.externalUrl} external>
                  Visit {domain ?? product.name}
                </ButtonLink>
              ) : null}
              {underDevelopment ? (
                <ButtonLink href={EARLY_ACCESS_HREF} arrow>
                  Request early access
                </ButtonLink>
              ) : null}
              <ButtonLink href="/contact" variant="outline">
                Contact us
              </ButtonLink>
            </div>
          </Reveal>
          {product.screenshot || showMediaPlaceholders ? (
            <Reveal delay={0.1}>
              <ImageSlot
                media={product.screenshot}
                slot={`screenshot · ${product.slug}`}
                ratio="16 / 10"
                priority
                className="border border-border"
                sizes="(min-width: 1024px) 45vw, 100vw"
              />
            </Reveal>
          ) : null}
        </Container>
      </section>

      <Section labelledBy="overview-title">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal>
            <SectionHeading id="overview-title" eyebrow="Overview" title={`About ${product.name}`} />
          </Reveal>
          <Reveal delay={0.08} className="space-y-5 text-lg leading-relaxed text-muted">
            {product.overview.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
        </div>
      </Section>

      <Section tone="surface" labelledBy="features-title">
        <Reveal>
          <SectionHeading
            id="features-title"
            eyebrow={planned ? "Planned capabilities" : "Features"}
            title={planned ? "What it is being built to do" : "What it offers"}
            description={planned ? "These capabilities are planned and are not yet available." : undefined}
          />
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {product.features.map((f) => (
            <li key={f.title} className="flex gap-4 rounded-xl border border-border bg-background p-6">
              {f.isPlanned ? null : (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CheckIcon className="size-4" />
                </span>
              )}
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading text-base font-bold text-text">{f.title}</h3>
                  {f.isPlanned ? <StatusBadge status="Planned" /> : null}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {showGallery ? (
        <Section labelledBy="gallery-title">
          <Reveal>
            <SectionHeading id="gallery-title" eyebrow="Gallery" title={`${product.name} in pictures`} />
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.gallery.length
              ? product.gallery.map((img) => (
                  <ImageSlot key={img.src} media={img} slot="gallery" ratio="16 / 10" />
                ))
              : [1, 2, 3].map((n) => <ImageSlot key={n} media={null} slot={`screenshot ${n}`} ratio="16 / 10" />)}
          </div>
          <VideoSlot
            media={product.video}
            slot={`video · ${product.slug}`}
            ratio="16 / 9"
            showPlaceholder={showMediaPlaceholders}
            className="mt-6"
            sizes="100vw"
          />
        </Section>
      ) : null}

      {related.length ? (
        <Section tone="surface" labelledBy="related-title">
          <Reveal>
            <SectionHeading id="related-title" eyebrow={product.divisionName} title="Related products" />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </Section>
      ) : null}

      <ContactBanner />
    </>
  );
}
