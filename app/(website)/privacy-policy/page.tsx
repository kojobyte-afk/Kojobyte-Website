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
    title: "Privacy Policy",
    description: "How KOJOBYTE Technologies collects, uses and protects personal information submitted through kojobyte.com.",
    path: "/privacy-policy",
  });
}

/*
 * Text comes from Settings > Legal pages in the admin; the draft below shows until it is filled in.
 */
export default async function PrivacyPolicyPage() {
  const siteSettings = await getSiteSettings();
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" />
      <Section tone="surface">
        <Prose>
          {siteSettings.privacyPolicy ? (
            <RichText text={siteSettings.privacyPolicy} />
          ) : (
            <>
          <p className="rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium !text-accent">
            Draft for review. The final policy text will be published before launch.
          </p>
          <p>
            This policy explains how {siteSettings.companyName} (&quot;KOJOBYTE&quot;, &quot;we&quot;) handles personal
            information submitted through kojobyte.com, in line with Ghana&apos;s Data Protection Act, 2012 (Act 843).
          </p>
          <h2>What we collect</h2>
          <p>When you use our contact or early-access form, we collect:</p>
          <ul>
            <li>your full name and email address;</li>
            <li>your phone number, if you choose to provide it;</li>
            <li>the enquiry type, subject and message you write;</li>
            <li>a one-way hashed version of your IP address, used only to prevent spam and abuse.</li>
          </ul>
          <p>We do not ask for or store CVs, identity documents or payment details on this website.</p>
          <h2>Why we collect it</h2>
          <p>
            We use this information only to read and respond to your enquiry, and to protect the form from spam. We do
            not sell your information or use it for unrelated marketing.
          </p>
          <h2>How long we keep it</h2>
          <p>
            We keep enquiries only for as long as needed to respond to them and for our reasonable business records.
            [Retention period to be confirmed.]
          </p>
          <h2>Who can see it</h2>
          <p>
            Enquiries can be viewed only by authorised KOJOBYTE staff through a secure, access-controlled system.
          </p>
          <h2>Your rights</h2>
          <p>
            You can ask to see, correct or delete the personal information you have sent us. To make a request, call{" "}
            <a href={siteSettings.phoneHref}>{siteSettings.phone}</a>
            {siteSettings.email ? (
              <>
                {" "}or email <a href={`mailto:${siteSettings.email}`}>{siteSettings.email}</a>
              </>
            ) : null}{" "}
            or use our <Link href="/contact">contact form</Link>.
          </p>
          <h2>Product platforms</h2>
          <p>
            KOJOBYTE products such as KOJOBYTE Books, KOJOBYTE Play and KOJOBYTE Ride run on their own websites, which
            have their own terms and privacy information.
          </p>
            </>
          )}
        </Prose>
      </Section>
    </>
  );
}
