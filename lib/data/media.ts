import type { HomepageSlot, Media, MediaImage, MediaVideo } from "@/types";
import { getSiteContent } from "@/lib/content/queries";

/**
 * Homepage media slots (ROADMAP.md section 6), filled by admins. Empty slots
 * are hidden on the live site; in development they render as labelled
 * placeholders so the layout can be reviewed.
 */
export async function getHomepageMedia(): Promise<Record<HomepageSlot, Media | null>> {
  return (await getSiteContent()).homepageMedia;
}

export function asImage(media: Media | null): MediaImage | null {
  return media?.kind === "image" ? media : null;
}

export function asVideo(media: Media | null): MediaVideo | null {
  return media?.kind === "video" ? media : null;
}

/** Show labelled placeholder boxes for empty slots (never in production). */
export const showMediaPlaceholders =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_SHOW_MEDIA_PLACEHOLDERS === "true";
