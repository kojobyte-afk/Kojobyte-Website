"use client";

import type { ActionResult } from "@/lib/admin/result";
import type { MediaOption } from "@/lib/admin/media";
import { PRODUCT_STATUSES } from "@/lib/validation/admin";
import { ActionForm, CheckboxField, SelectField, TextAreaField, TextField } from "./form";
import { GalleryPicker, MediaPicker } from "./media-picker";
import { Repeater } from "./repeater";

export type ProductFormValues = {
  division_id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  external_url: string | null;
  status: string;
  logo_id: string | null;
  screenshot_id: string | null;
  video_id: string | null;
  display_order: number;
  is_published: boolean;
  features: { title: string; description: string; is_planned: boolean }[];
  gallery: string[];
};

export function ProductForm({
  action,
  values,
  media,
  divisions,
  isNew,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  values?: ProductFormValues;
  media: MediaOption[];
  divisions: { id: string; name: string }[];
  isNew?: boolean;
}) {
  return (
    <ActionForm action={action} submitLabel={isNew ? "Create product" : "Save changes"}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="name" label="Name" defaultValue={values?.name} required />
        <SelectField
          name="division_id"
          label="Division"
          defaultValue={values?.division_id ?? divisions[0]?.id}
          options={divisions.map((d) => ({ value: d.id, label: d.name }))}
        />
      </div>
      <TextField
        name="slug"
        label="Slug"
        defaultValue={values?.slug}
        hint="Used in the address: /products/<slug>. Leave empty to create it from the name."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="status"
          label="Status"
          defaultValue={values?.status ?? "Active"}
          options={PRODUCT_STATUSES.map((s) => ({ value: s, label: s }))}
          hint="Anything other than Active shows a badge on the website."
        />
        <TextField
          name="external_url"
          label="External link"
          type="url"
          placeholder="https://"
          defaultValue={values?.external_url ?? ""}
          hint="The product's live platform. Empty = no “Visit” button."
        />
      </div>
      <TextAreaField name="short_description" label="Short description" rows={2} defaultValue={values?.short_description} hint="Shown on product cards." />
      <TextAreaField
        name="full_description"
        label="Overview"
        rows={6}
        defaultValue={values?.full_description}
        hint="Shown on the product page. Separate paragraphs with a blank line."
      />
      <Repeater
        name="features"
        label="Features"
        addLabel="Add feature"
        hint="Tick “Planned” for anything not yet available. Under Development products may only list planned features."
        columns={[
          { key: "title", label: "Title" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "is_planned", label: "Planned (not yet available)", type: "checkbox" },
        ]}
        defaultValue={values?.features}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <MediaPicker name="logo_id" label="Logo" kind="image" options={media} defaultValue={values?.logo_id} />
        <MediaPicker name="screenshot_id" label="Screenshot (16:9)" kind="image" options={media} defaultValue={values?.screenshot_id} />
        <MediaPicker name="video_id" label="Video (optional)" kind="video" options={media} defaultValue={values?.video_id} />
      </div>
      <GalleryPicker name="gallery" label="Screenshot gallery" options={media} defaultValue={values?.gallery} />
      <TextField name="display_order" label="Display order" type="number" min={0} defaultValue={values?.display_order ?? 0} fieldClassName="max-w-40" />
      <CheckboxField name="is_published" label="Published" hint="Visible on the website when its division is also published." defaultChecked={values?.is_published ?? false} />
    </ActionForm>
  );
}
