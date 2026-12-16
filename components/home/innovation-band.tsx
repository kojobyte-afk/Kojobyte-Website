import Link from "next/link";
import { focusAreas } from "@/lib/data/company";
import { asVideo, getHomepageMedia, showMediaPlaceholders } from "@/lib/data/media";
import { ButtonLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { VideoSlot } from "@/components/media/video-slot";
import { Reveal } from "@/components/ui/reveal";

export async function InnovationBand() {
  const media = await getHomepageMedia();
  return (
    <Section tone="primary" labelledBy="innovation-title">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <Reveal>
          <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-on-dark-muted uppercase">Innovation</p>
          <h2 id="innovation-title" className="font-heading text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
            Driving Innovation Through Technology.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-on-dark-muted">
            From software development to artificial intelligence, we apply technology where it makes a practical
            difference for learners, schools, parents and businesses.
          </p>
          <ButtonLink href="/innovation" variant="on-dark" arrow className="mt-8">
            Explore Innovation
          </ButtonLink>
        </Reveal>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {focusAreas.map((area, i) => (
            <li key={area.title}>
              <Reveal delay={i * 0.04} className="h-full">
                <Link
                  href={area.href}
                  className="flex h-full min-h-28 flex-col justify-between rounded-lg border border-white/20 bg-white/[0.06] p-5 transition-colors hover:border-white/50 hover:bg-white/10"
                >
                  <span className="font-heading text-xs font-bold text-on-dark-muted">0{i + 1}</span>
                  <span className="mt-4 font-heading text-base leading-snug font-bold text-white">{area.title}</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <VideoSlot
        media={asVideo(media.demo_video)}
        slot="demo_video · product demo"
        ratio="21 / 9"
        showPlaceholder={showMediaPlaceholders}
        className="mt-14"
        sizes="100vw"
      />
    </Section>
  );
}
