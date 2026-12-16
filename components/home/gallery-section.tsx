import { asImage, asVideo, getHomepageMedia, showMediaPlaceholders } from "@/lib/data/media";
import { ImageSlot } from "@/components/media/image-slot";
import { VideoSlot } from "@/components/media/video-slot";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

/** "KOJOBYTE in action" gallery. Hidden entirely until at least one slot is filled. */
export async function GallerySection() {
  const all = await getHomepageMedia();
  const m = {
    gallery_feature: asImage(all.gallery_feature),
    gallery_1: asImage(all.gallery_1),
    gallery_2: asImage(all.gallery_2),
    gallery_3: asImage(all.gallery_3),
    gallery_video: asVideo(all.gallery_video),
  };
  const filled = [m.gallery_feature, m.gallery_1, m.gallery_2, m.gallery_3, m.gallery_video].some(Boolean);
  if (!filled && !showMediaPlaceholders) return null;

  return (
    <Section tone="surface" labelledBy="gallery-title">
      <Reveal>
        <SectionHeading id="gallery-title" eyebrow="KOJOBYTE in action" title="Moments from our work" />
      </Reveal>
      <div className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <ImageSlot
          media={m.gallery_feature}
          slot="gallery_feature"
          ratio="1 / 1"
          className="col-span-2 row-span-2"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <ImageSlot media={m.gallery_1} slot="gallery_1" ratio="1 / 1" sizes="(min-width: 768px) 25vw, 50vw" />
        <ImageSlot media={m.gallery_2} slot="gallery_2" ratio="1 / 1" sizes="(min-width: 768px) 25vw, 50vw" />
        <ImageSlot media={m.gallery_3} slot="gallery_3" ratio="1 / 1" sizes="(min-width: 768px) 25vw, 50vw" />
        <VideoSlot
          media={m.gallery_video}
          slot="gallery_video"
          ratio="1 / 1"
          showPlaceholder={showMediaPlaceholders}
          sizes="(min-width: 768px) 25vw, 50vw"
        />
      </div>
    </Section>
  );
}
