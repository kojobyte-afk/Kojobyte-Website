"use client";

import Image from "next/image";
import { useState } from "react";
import type { MediaVideo } from "@/types";
import { cn } from "@/lib/utils/cn";
import { parseVideoUrl } from "@/lib/utils/video";
import { PlayIcon } from "@/components/ui/icons";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * Click-to-play video slot. Shows the cover image and a play button; the
 * player only loads after the visitor clicks (no autoplay on page load).
 */
export function VideoSlot({
  media,
  slot,
  ratio,
  showPlaceholder,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
}: {
  media: MediaVideo | null;
  slot: string;
  ratio: string;
  showPlaceholder: boolean;
  sizes?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  if (!media && !showPlaceholder) return null;

  const source = media ? parseVideoUrl(media.url) : null;
  const cover = media?.cover?.src ?? (source?.type === "youtube" ? source.thumbnail : null);

  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-navy", className)} style={{ aspectRatio: ratio }}>
      {!media ? (
        <MediaPlaceholder label={slot} kind="video" />
      ) : playing && source ? (
        source.type === "file" ? (
          <video src={source.src} controls autoPlay playsInline className="h-full w-full object-cover" title={media.title} />
        ) : (
          <iframe
            src={source.embedUrl}
            title={media.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex items-center justify-center"
          aria-label={`Play ${media.title} video`}
          disabled={!source}
        >
          {cover ? (
            <Image src={cover} alt="" fill sizes={sizes} className="object-cover" />
          ) : null}
          <span className="absolute inset-0 bg-navy/25 transition-colors group-hover:bg-navy/35" />
          <span className="relative flex size-16 items-center justify-center rounded-full bg-white text-primary shadow-lg transition-transform duration-200 group-hover:scale-105">
            <PlayIcon className="ml-1 size-7" />
          </span>
        </button>
      )}
    </div>
  );
}
