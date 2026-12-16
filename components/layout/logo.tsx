import Image from "next/image";
import Link from "next/link";
import type { MediaImage } from "@/types";
import { cn } from "@/lib/utils/cn";

/** Uploaded logo (Settings) when set; otherwise the KOJOBYTE / TECHNOLOGIES text lock-up. */
export function Logo({
  onDark = false,
  className,
  image,
  name = "KOJOBYTE Technologies",
}: {
  onDark?: boolean;
  className?: string;
  image?: MediaImage | null;
  name?: string;
}) {
  if (image) {
    return (
      <Link href="/" className={cn("relative block h-10 w-40", className)} aria-label={`${name}, home`}>
        <Image src={image.src} alt="" fill sizes="160px" className="object-contain object-left" priority />
      </Link>
    );
  }
  return (
    <Link href="/" className={cn("inline-flex flex-col leading-none", className)} aria-label={`${name}, home`}>
      <span className={cn("font-heading text-xl font-extrabold tracking-[0.06em]", onDark ? "text-white" : "text-primary")}>
        KOJOBYTE
      </span>
      <span
        className={cn(
          "mt-1 text-[9.5px] font-semibold tracking-[0.42em]",
          onDark ? "text-on-dark-muted" : "text-muted",
        )}
      >
        TECHNOLOGIES
      </span>
    </Link>
  );
}
