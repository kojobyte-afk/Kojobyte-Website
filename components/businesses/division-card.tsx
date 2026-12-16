import Link from "next/link";
import type { Division } from "@/types";
import { divisionHref } from "@/lib/data/divisions";
import { ImageSlot } from "@/components/media/image-slot";
import { buttonClasses } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";

export function DivisionCard({ division }: { division: Division }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(5,1,74,0.08)]">
      <ImageSlot
        media={division.image}
        slot={`division image · ${division.slug}`}
        ratio="16 / 10"
        className="rounded-none"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col p-7">
        <p className="font-heading text-sm font-bold text-accent">{division.number}</p>
        <h3 className="mt-2 font-heading text-xl font-extrabold tracking-wide text-text uppercase">{division.name}</h3>
        <p className="mt-3 flex-1 leading-relaxed text-muted">{division.description}</p>
        <Link
          href={divisionHref(division.slug)}
          className={buttonClasses("outline", "mt-7 self-start")}
          aria-label={`Explore ${division.name}`}
        >
          Explore <ArrowRightIcon />
        </Link>
      </div>
    </article>
  );
}
