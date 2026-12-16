/** Row shapes returned by the public content query (lib/content/queries.ts). */

export type MediaRow = {
  id: string;
  kind: "image" | "video";
  storage_path: string | null;
  external_url: string | null;
  alt_text: string | null;
  title: string | null;
  cover?: MediaRow | null;
};

export type DivisionRow = {
  id: string;
  name: string;
  slug: string;
  number: string;
  description: string;
  hero_line: string;
  introduction: string[];
  areas_of_focus: { title: string; description: string }[];
  display_order: number;
  is_published: boolean;
  image: MediaRow | null;
};

export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  external_url: string | null;
  status: "Active" | "Under Development" | "Coming Soon" | "Discontinued";
  display_order: number;
  is_published: boolean;
  division: { slug: string; name: string } | null;
  features: { title: string; description: string; is_planned: boolean; display_order: number }[];
  logo: MediaRow | null;
  screenshot: MediaRow | null;
  video: MediaRow | null;
  gallery: { display_order: number; media: MediaRow | null }[];
};

export type HomepageSlotRow = { slot: string; media: MediaRow | null };

export type SettingRow = { key: string; value: unknown };
