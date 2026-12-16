import { cn } from "@/lib/utils/cn";
import { Container } from "./container";

type Tone = "background" | "surface" | "navy" | "primary";

const tones: Record<Tone, string> = {
  background: "bg-background text-text",
  surface: "bg-surface text-text",
  navy: "on-dark bg-navy text-white",
  primary: "on-dark bg-primary text-white",
};

export function Section({
  tone = "background",
  id,
  className,
  containerClassName,
  labelledBy,
  children,
}: {
  tone?: Tone;
  id?: string;
  className?: string;
  containerClassName?: string;
  labelledBy?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-20 sm:py-24", tones[tone], className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
