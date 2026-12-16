import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { focusAreas } from "@/lib/data/company";
import { PageHero } from "@/components/sections/page-hero";
import { ContactBanner } from "@/components/sections/contact-banner";
import { Section } from "@/components/ui/section";
import { TextLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Innovation & Technology",
    description: "The six technology focus areas behind KOJOBYTE's products: software development, artificial intelligence, digital platforms, education technology, business automation and technology-enabled services.",
    path: "/innovation",
  });
}

export default function InnovationPage() {
  return (
    <>
      <PageHero
        eyebrow="Innovation & Technology"
        title="Driving Innovation Through Technology."
        description="Six focus areas shape how we build. Each one is connected to a KOJOBYTE product you can explore."
      />
      <Section labelledBy="focus-title">
        <h2 id="focus-title" className="sr-only">Focus areas</h2>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {focusAreas.map((area, i) => (
            <li key={area.title}>
              <Reveal delay={(i % 3) * 0.06} className="h-full">
                <article className="flex h-full flex-col rounded-xl border border-border bg-surface p-8">
                  <p className="font-heading text-sm font-bold text-accent">0{i + 1}</p>
                  <h3 className="mt-3 font-heading text-xl font-bold text-text">{area.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-muted">{area.description}</p>
                  <TextLink href={area.href} className="mt-6">
                    {area.linkLabel}
                  </TextLink>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBanner />
    </>
  );
}
