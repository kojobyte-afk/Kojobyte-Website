import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";

export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  aside,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="on-dark bg-navy text-white">
      <Container className={aside ? "grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:items-center" : "py-20 sm:py-24"}>
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.2em] text-on-dark-muted uppercase">{eyebrow}</p>
          <h1 className="mt-5 max-w-4xl font-heading text-4xl leading-[1.08] font-extrabold text-balance sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-dark-muted">{description}</p>
          ) : null}
          {actions ? <div className="mt-9 flex flex-col gap-3 sm:flex-row">{actions}</div> : null}
        </Reveal>
        {aside ? <Reveal delay={0.1}>{aside}</Reveal> : null}
      </Container>
    </section>
  );
}
