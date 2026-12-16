import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/settings";
import { pageMetadata } from "@/lib/seo/metadata";
import { jsonLd, websiteJsonLd } from "@/lib/seo/structured-data";
import { Hero } from "@/components/home/hero";
import { Introduction } from "@/components/home/introduction";
import { DivisionsSection } from "@/components/home/divisions-section";
import { ProductsSection } from "@/components/home/products-section";
import { InnovationBand } from "@/components/home/innovation-band";
import { GuidesSection } from "@/components/home/guides-section";
import { GallerySection } from "@/components/home/gallery-section";
import { ContactBanner } from "@/components/sections/contact-banner";

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  return pageMetadata({
    title: `${siteSettings.companyName} | ${siteSettings.tagline}`,
    description: siteSettings.seoDescription,
    path: "/",
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const siteSettings = await getSiteSettings();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteJsonLd(siteSettings)) }} />
      <Hero />
      <Introduction />
      <DivisionsSection />
      <ProductsSection />
      <InnovationBand />
      <GuidesSection />
      {/* "Latest news" (max 3) goes here once News is switched on — Phase 9a. */}
      <GallerySection />
      <ContactBanner />
    </>
  );
}
