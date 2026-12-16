import { asImage, asVideo, getHomepageMedia, showMediaPlaceholders } from "@/lib/data/media";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ImageSlot } from "@/components/media/image-slot";
import { VideoSlot } from "@/components/media/video-slot";
import { cn } from "@/lib/utils/cn";

export async function Hero() {
  const m = await getHomepageMedia();
  const heroVideo = asVideo(m.hero_video);
  const photos = [
    { media: asImage(m.hero_photo_1), slot: "hero_photo_1 · classroom" },
    { media: asImage(m.hero_photo_2), slot: "hero_photo_2 · Ride bus" },
    { media: asImage(m.hero_photo_3), slot: "hero_photo_3 · team" },
  ];
  const hasVisuals = showMediaPlaceholders || heroVideo || photos.some((p) => p.media);

  return (
    <section aria-labelledby="hero-title" className="on-dark relative overflow-hidden bg-navy text-white">
      <Container
        className={cn(
          "grid gap-14 py-20 sm:py-24 lg:py-28",
          hasVisuals && "lg:grid-cols-[1.05fr_1fr] lg:items-center",
        )}
      >
        {/* Above the fold: no fade, so the heading paints immediately (LCP). */}
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-on-dark-muted uppercase">
            KOJOBYTE Technologies · Accra, Ghana
          </p>
          <h1
            id="hero-title"
            className={cn(
              "mt-6 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl xl:text-6xl",
              !hasVisuals && "max-w-4xl lg:text-7xl",
            )}
          >
            BUILDING TECHNOLOGY. EMPOWERING POSSIBILITIES.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-on-dark-muted">
            We develop innovative digital solutions, educational platforms and technology-driven services that empower
            people, businesses and communities.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/businesses" variant="on-dark" arrow>
              Explore Our Businesses
            </ButtonLink>
            <ButtonLink href="/about" variant="on-dark-outline">
              Discover KOJOBYTE
            </ButtonLink>
          </div>
        </div>

        {hasVisuals ? (
          <div className="space-y-3">
            <VideoSlot
              media={heroVideo}
              slot="hero_video · showreel"
              ratio="16 / 9"
              showPlaceholder={showMediaPlaceholders}
            />
            <div className="grid grid-cols-3 gap-3">
              {photos.map((p) => (
                <ImageSlot key={p.slot} media={p.media} slot={p.slot} ratio="4 / 3" sizes="(min-width: 1024px) 15vw, 33vw" />
              ))}
            </div>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
