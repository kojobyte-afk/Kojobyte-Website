import { asImage, getHomepageMedia } from "@/lib/data/media";
import { getSiteSettings } from "@/lib/data/settings";
import { ImageSlot } from "@/components/media/image-slot";
import { Section } from "@/components/ui/section";
import { TextLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export async function Introduction() {
  const [media, siteSettings] = await Promise.all([getHomepageMedia(), getSiteSettings()]);
  return (
    <Section tone="surface" labelledBy="intro-title">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-accent uppercase">Who we are</p>
          <h2 id="intro-title" className="font-heading text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
            Technology with Purpose. Innovation with Impact.
          </h2>
          <ImageSlot
            media={asImage(media.intro_photo)}
            slot="intro_photo · office / team"
            ratio="3 / 2"
            className="mt-10"
            sizes="(min-width: 1024px) 45vw, 100vw"
          />
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col justify-end">
          <p className="text-lg leading-relaxed text-muted">{siteSettings.companyDescription}</p>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            We build and operate platforms for learners, teachers, schools, parents and businesses: from
            curriculum-aligned textbooks and digital learning to student transportation and business software. Each
            of our three divisions focuses on solving everyday problems with technology people can rely on.
          </p>
          <TextLink href="/about" className="mt-8">
            About KOJOBYTE
          </TextLink>
        </Reveal>
      </div>
    </Section>
  );
}
