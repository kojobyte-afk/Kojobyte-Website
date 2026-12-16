import { cn } from "@/lib/utils/cn";

export function InfoCard({
  title,
  children,
  label,
  className,
  as: H = "h3",
}: {
  title: string;
  children: React.ReactNode;
  label?: string;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className={cn("h-full rounded-xl border border-border bg-surface p-7", className)}>
      {label ? <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-accent uppercase">{label}</p> : null}
      <H className="font-heading text-lg font-bold text-text">{title}</H>
      <div className="mt-3 leading-relaxed text-muted">{children}</div>
    </div>
  );
}
