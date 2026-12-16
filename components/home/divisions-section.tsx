import { getDivisions } from "@/lib/data/divisions";
import { DivisionCard } from "@/components/businesses/division-card";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export async function DivisionsSection() {
  const divisions = await getDivisions();
  return (
    <Section labelledBy="divisions-title">
      <Reveal>
        <SectionHeading id="divisions-title" eyebrow="Our Businesses" title="Three divisions, one purpose" />
      </Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {divisions.map((d, i) => (
          <Reveal key={d.slug} delay={i * 0.06}>
            <DivisionCard division={d} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
