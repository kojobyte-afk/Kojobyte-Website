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

export function websiteJsonLd(siteSettings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteSettings.companyName,
    url: siteSettings.siteUrl,
    publisher: { "@type": "Organization", name: siteSettings.companyName, url: siteSettings.siteUrl },
  };
}

export function productJsonLd(product: Product, siteSettings: SiteSettings) {
  const image = product.screenshot?.src ?? product.logo?.src;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url: `${siteSettings.siteUrl}/products/${product.slug}`,
    brand: { "@type": "Brand", name: siteSettings.companyName },
    manufacturer: { "@type": "Organization", name: siteSettings.companyName, url: siteSettings.siteUrl },
    ...(image ? { image } : {}),
    // No offers or ratings: none are published, so none are claimed.
  };
}

/** Breadcrumb trail, e.g. Home > Our Businesses > Education. */
export function breadcrumbJsonLd(siteSettings: SiteSettings, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteSettings.siteUrl}${item.path}`,
    })),
  };
}

/** Serialise JSON-LD safely for an inline <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
