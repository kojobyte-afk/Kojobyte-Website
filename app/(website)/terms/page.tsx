import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/settings";
import { PageHero } from "@/components/sections/page-hero";
import { Prose } from "@/components/sections/prose";
import { RichText } from "@/components/sections/rich-text";
import { Section } from "@/components/ui/section";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Terms & Conditions",
    description: "Terms for using the KOJOBYTE Technologies website, kojobyte.com.",
    path: "/terms",
  });
}

/*
 * Text comes from Settings > Legal pages in the admin; the draft below shows until it is filled in.
 */
export default async function TermsPage() {
  const siteSettings = await getSiteSettings();
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms & Conditions" />
      <Section tone="surface">
        <Prose>
          {siteSettings.terms ? (
            <RichText text={siteSettings.terms} />
          ) : (
            <>
          <p className="rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium !text-accent">
            Draft for review. The final terms will be published before launch.
          </p>
          <p>
            These terms apply to your use of kojobyte.com, the corporate website of {siteSettings.companyName}. By using
            this website you agree to them.
          </p>
          <h2>About this website</h2>
          <p>
            This website provides information about KOJOBYTE Technologies, its business divisions and its products.
            Each product runs on its own platform, which has its own terms.
          </p>
          <h2>Content</h2>
          <p>
            The text, design, logos and media on this website belong to KOJOBYTE Technologies unless stated
            otherwise. You may not copy or reuse them without permission.
          </p>
          <h2>Product status</h2>
          <p>
            Products marked &quot;Under Development&quot; are not yet available, and their planned capabilities may
            change.
          </p>
          <h2>Links to other websites</h2>
          <p>We are not responsible for the content of websites that we do not operate.</p>
          <h2>Your enquiries</h2>
          <p>
            How we handle information you send us is described in our <Link href="/privacy-policy">Privacy Policy</Link>.
          </p>
          <h2>Contact</h2>
          <p>
            Questions about these terms can be sent through our <Link href="/contact">contact page</Link> or by phone on{" "}
            <a href={siteSettings.phoneHref}>{siteSettings.phone}</a>.
          </p>
            </>
          )}
        </Prose>
      </Section>
    </>
  );
}
