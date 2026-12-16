import type { Product, SiteSettings } from "@/types";

export function organizationJsonLd(siteSettings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteSettings.companyName,
    url: siteSettings.siteUrl,
    description: siteSettings.companyDescription,
    slogan: siteSettings.tagline,
    ...(siteSettings.phoneHref ? { telephone: siteSettings.phoneHref.replace(/^tel:/, "") } : {}),
    ...(siteSettings.email ? { email: siteSettings.email } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: siteSettings.address.city,
      addressCountry: "GH",
    },
    ...(siteSettings.socialLinks.length ? { sameAs: siteSettings.socialLinks.map((s) => s.url) } : {}),
  };
}

export function productJsonLd(product: Product, siteSettings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url: `${siteSettings.siteUrl}/products/${product.slug}`,
    brand: { "@type": "Brand", name: siteSettings.companyName },
  };
}

/** Serialise JSON-LD safely for an inline <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
