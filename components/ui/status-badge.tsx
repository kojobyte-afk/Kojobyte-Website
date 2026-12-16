import type { ProductStatus } from "@/types";
import { cn } from "@/lib/utils/cn";

/** Status badge. Wine is for light backgrounds only; on dark it switches to white. */
export function StatusBadge({
  status,
  onDark = false,
  className,
}: {
  status: ProductStatus | "Planned";
  onDark?: boolean;
  className?: string;
}) {
  const highlighted = status !== "Active";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase",
        onDark
          ? "border-white/60 text-white"
          : highlighted
            ? "border-accent/30 bg-accent/5 text-accent"
            : "border-primary/20 bg-primary/5 text-primary",
        className,
      )}
    >
      {status}
    </span>
  );
}
