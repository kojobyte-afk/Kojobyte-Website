import Image from "next/image";
import type { MediaImage } from "@/types";
import { showMediaPlaceholders } from "@/lib/data/media";
import { cn } from "@/lib/utils/cn";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * A managed image slot with a fixed aspect ratio. Empty slots render nothing
 * on the live site and a labelled placeholder in preview.
 */
export function ImageSlot({
  media,
  slot,
  ratio,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  className,
}: {
  media: MediaImage | null;
  slot: string;
  ratio: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (!media && !showMediaPlaceholders) return null;
  return (
    <div className={cn("relative overflow-hidden rounded-lg", className)} style={{ aspectRatio: ratio }}>
      {media ? (
        <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <MediaPlaceholder label={slot} kind="image" />
      )}
    </div>
  );
}

export function hasMedia(...items: unknown[]): boolean {
  return showMediaPlaceholders || items.some(Boolean);
}
