import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Add a slug.")
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only (e.g. kojobyte-books).");

export const optionalUuid = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.uuid("Choose a valid item.").nullable());

export const httpsUrlOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "Use a full https:// link, or leave empty.")
  .transform((v) => (v === "" ? null : v));

/** Paragraphs separated by blank lines. */
export const paragraphs = (max = 6000) =>
  z
    .string()
    .max(max)
    .transform((v) =>
      v
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    );

const titled = z.object({
  title: z.string().trim().min(1, "Each item needs a title.").max(120),
  description: z.string().trim().max(600),
});

export const divisionSchema = z.object({
  name: z.string().trim().min(2, "Add a name.").max(120),
  slug: slugSchema,
  number: z.string().trim().min(1, "Add a number (e.g. 04).").max(4),
  description: z.string().trim().min(10, "Add a short description.").max(300),
  hero_line: z.string().trim().max(300),
  introduction: paragraphs(),
  areas_of_focus: z.array(titled).max(12),
  image_id: optionalUuid,
  display_order: z.coerce.number().int().min(0).max(999),
  is_published: z.boolean(),
});

export const PRODUCT_STATUSES = ["Active", "Under Development", "Coming Soon", "Discontinued"] as const;

export const productSchema = z.object({
  division_id: z.uuid("Choose a division."),
  name: z.string().trim().min(2, "Add a name.").max(120),
  slug: slugSchema,
  short_description: z.string().trim().min(10, "Add a short description.").max(300),
  full_description: z.string().trim().max(6000),
  external_url: httpsUrlOrEmpty,
  status: z.enum(PRODUCT_STATUSES),
  logo_id: optionalUuid,
  screenshot_id: optionalUuid,
  video_id: optionalUuid,
  display_order: z.coerce.number().int().min(0).max(999),
  is_published: z.boolean(),
  features: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Each feature needs a title.").max(120),
        description: z.string().trim().max(600),
        is_planned: z.boolean(),
      }),
    )
    .max(30),
  gallery: z.array(z.uuid()).max(20),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
