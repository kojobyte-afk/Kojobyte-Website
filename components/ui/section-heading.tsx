import { cn } from "@/lib/utils/cn";

/**
 * Eyebrow + heading. Wine (accent) eyebrows are only used on light
 * backgrounds; on dark backgrounds the eyebrow is a light tint.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  onDark = false,
  align = "left",
  as: Tag = "h2",
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  onDark?: boolean;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "mb-4 text-xs font-semibold tracking-[0.18em] uppercase",
            onDark ? "text-on-dark-muted" : "text-accent",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <Tag
        id={id}
        className={cn(
          "font-heading font-extrabold text-balance",
          Tag === "h1" ? "text-4xl leading-[1.08] sm:text-5xl lg:text-6xl" : "text-3xl leading-tight sm:text-4xl",
          onDark ? "text-white" : "text-text",
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p className={cn("mt-5 text-lg leading-relaxed", onDark ? "text-on-dark-muted" : "text-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
