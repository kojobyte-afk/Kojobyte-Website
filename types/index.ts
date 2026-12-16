export type ProductStatus = "Active" | "Under Development" | "Coming Soon" | "Discontinued";

/** Division slugs come from the database (e.g. "education", "mobility"). */
export type DivisionSlug = string;

/** A managed media item. `null` = slot not filled yet (hidden on the live site). */
export type MediaImage = {
  kind: "image";
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export type MediaVideo = {
  kind: "video";
  title: string;
  /** YouTube / Vimeo page URL, or a direct MP4 URL. */
  url: string;
  cover?: MediaImage | null;
};

export type Media = MediaImage | MediaVideo;

export type Division = {
  slug: DivisionSlug;
  number: string;
  name: string;
  description: string;
  heroLine: string;
  introduction: string[];
  areasOfFocus: { title: string; description: string }[];
  image: MediaImage | null;
  displayOrder: number;
  isPublished: boolean;
};

export type ProductFeature = {
  title: string;
  description: string;
  isPlanned: boolean;
};

export type Product = {
  slug: string;
  name: string;
  divisionSlug: DivisionSlug;
  divisionName: string;
  shortDescription: string;
  overview: string[];
  status: ProductStatus;
  externalUrl: string | null;
  features: ProductFeature[];
  logo: MediaImage | null;
  screenshot: MediaImage | null;
  gallery: MediaImage[];
  video: MediaVideo | null;
  displayOrder: number;
  isPublished: boolean;
};

export type SocialLink = { label: string; url: string };

export type SiteSettings = {
  companyName: string;
  shortName: string;
  tagline: string;
  siteUrl: string;
  seoDescription: string;
  companyDescription: string;
  footerDescription: string;
  address: { city: string; country: string };
  phone: string;
  phoneHref: string;
  email: string | null;
  socialLinks: SocialLink[];
  showNews: boolean;
  showCareers: boolean;
  /** Uploaded logo (header); null = text lock-up. */
  logo: MediaImage | null;
  faviconUrl: string | null;
  /** Admin-edited legal text; null = show the draft. */
  privacyPolicy: string | null;
  terms: string | null;
};

/** Everything the public website reads from the database. */
export type SiteContent = {
  settings: SiteSettings;
  divisions: Division[];
  products: Product[];
  homepageMedia: Record<HomepageSlot, Media | null>;
};

export const HOMEPAGE_SLOTS = [
  "hero_video",
  "hero_photo_1",
  "hero_photo_2",
  "hero_photo_3",
  "intro_photo",
  "demo_video",
  "gallery_feature",
  "gallery_1",
  "gallery_2",
  "gallery_3",
  "gallery_video",
] as const;

export type HomepageSlot = (typeof HOMEPAGE_SLOTS)[number];
