import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";

export function ContactBanner() {
  return (
    <section aria-labelledby="contact-banner-title" className="on-dark bg-navy py-20 text-white sm:py-24">
      <Container>
        <Reveal className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="contact-banner-title" className="font-heading text-3xl font-extrabold sm:text-4xl">
              Let&apos;s Build the Future Together.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-on-dark-muted">
              Have a project, partnership idea or business enquiry? Connect with KOJOBYTE Technologies.
            </p>
          </div>
          <ButtonLink href="/contact" variant="on-dark" arrow className="shrink-0">
            Contact Our Team
          </ButtonLink>
        </Reveal>
      </Container>
    </section>
  );
}
