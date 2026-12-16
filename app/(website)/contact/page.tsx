import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { enquiryCategories } from "@/lib/data/company";
import { getSiteSettings } from "@/lib/data/settings";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Contact Us",
    description: "Contact KOJOBYTE Technologies in Accra, Ghana for general enquiries, business partnerships, education, mobility and business technology.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();
  return (
    <>
      <PageHero
        eyebrow="Contact Us"
        title="Let's Build the Future Together."
        description="Have a project, partnership idea or business enquiry? Send us a message and our team will get back to you."
      />
      <Section labelledBy="contact-form-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <Reveal className="space-y-10">
            <div>
              <h2 id="contact-form-title" className="font-heading text-2xl font-bold text-text">
                Get in touch
              </h2>
              <dl className="mt-6 space-y-5">
                {siteSettings.phone ? (
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">Phone</dt>
                    <dd className="mt-1.5 text-lg font-medium text-text">
                      <a href={siteSettings.phoneHref} className="hover:text-primary">
                        {siteSettings.phone}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {siteSettings.email ? (
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">Email</dt>
                    <dd className="mt-1.5 text-lg font-medium text-text">
                      <a href={`mailto:${siteSettings.email}`} className="hover:text-primary">
                        {siteSettings.email}
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">Office</dt>
                  <dd className="mt-1.5 text-lg font-medium text-text">
                    {siteSettings.address.city}, {siteSettings.address.country}
                  </dd>
                </div>
              </dl>
              {siteSettings.socialLinks.length ? (
                <ul className="mt-6 flex flex-wrap gap-4">
                  {siteSettings.socialLinks.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-text">We can help with</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {enquiryCategories.map((c) => (
                  <li key={c} className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <ContactForm />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
