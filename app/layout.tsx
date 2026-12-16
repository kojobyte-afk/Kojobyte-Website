import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { getSiteSettings } from "@/lib/data/settings";
import { jsonLd, organizationJsonLd } from "@/lib/seo/structured-data";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const siteSettings = await getSiteSettings();
  return {
  metadataBase: new URL(siteSettings.siteUrl),
  title: {
    default: `${siteSettings.companyName} | ${siteSettings.tagline}`,
    template: `%s | ${siteSettings.companyName}`,
  },
  description: siteSettings.seoDescription,
  applicationName: siteSettings.companyName,
  // Pages set their own canonical URL and social tags (lib/seo/metadata.ts).
  openGraph: { type: "website", siteName: siteSettings.companyName, locale: "en_GH" },
  twitter: { card: "summary_large_image" },
  // Favicon from Settings when uploaded; otherwise the placeholder mark in public/icons.
  icons: siteSettings.faviconUrl
    ? { icon: siteSettings.faviconUrl, apple: siteSettings.faviconUrl }
    : { icon: { url: "/icons/kojobyte-mark.svg", type: "image/svg+xml" } },
  };
}

export const viewport: Viewport = {
  themeColor: "#05014A",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const siteSettings = await getSiteSettings();
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd(siteSettings)) }}
        />
        {children}
      </body>
    </html>
  );
}
