import { coreValues, mission, vision } from "@/lib/data/company";
import { InfoCard } from "@/components/sections/info-card";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export function GuidesSection() {
  return (
    <Section labelledBy="guides-title">
      <Reveal>
        <SectionHeading id="guides-title" eyebrow="What guides us" title="Mission, vision and values" />
      </Reveal>
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        <Reveal>
          <InfoCard label="Mission" title="Why we exist">
            {mission}
          </InfoCard>
        </Reveal>
        <Reveal delay={0.06}>
          <InfoCard label="Vision" title="Where we are going">
            {vision}
          </InfoCard>
        </Reveal>
        <Reveal delay={0.12}>
          <InfoCard label="Core values" title="How we work">
            <ul className="flex flex-wrap gap-2">
              {coreValues.map((v) => (
                <li
                  key={v.title}
                  className="rounded-full border border-border bg-background px-3 py-1 text-sm font-medium text-text"
                >
                  {v.title}
                </li>
              ))}
            </ul>
          </InfoCard>
        </Reveal>
      </div>
    </Section>
  );
}
