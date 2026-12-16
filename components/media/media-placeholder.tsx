import { cn } from "@/lib/utils/cn";

/** Neutral tinted box shown only in preview/development for an empty media slot. */
export function MediaPlaceholder({
  label,
  kind,
  className,
}: {
  label: string;
  kind: "image" | "video";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-1 border border-dashed border-[#c9cde0] bg-placeholder p-3 text-center",
        className,
      )}
      aria-hidden="true"
    >
      <span className="font-mono text-[11px] font-medium text-muted">{label}</span>
      <span className="text-[10px] tracking-wider text-muted/80 uppercase">{kind} slot · preview only</span>
    </div>
  );
}
