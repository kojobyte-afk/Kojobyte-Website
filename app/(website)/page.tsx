import { Hero } from "@/components/home/hero";
import { Introduction } from "@/components/home/introduction";
import { DivisionsSection } from "@/components/home/divisions-section";
import { ProductsSection } from "@/components/home/products-section";
import { InnovationBand } from "@/components/home/innovation-band";
import { GuidesSection } from "@/components/home/guides-section";
import { GallerySection } from "@/components/home/gallery-section";
import { ContactBanner } from "@/components/sections/contact-banner";

export default function HomePage() {
  return (
    <>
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
