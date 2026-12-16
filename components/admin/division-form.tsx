"use client";

import type { ActionResult } from "@/lib/admin/result";
import type { MediaOption } from "@/lib/admin/media";
import { ActionForm, CheckboxField, TextAreaField, TextField } from "./form";
import { MediaPicker } from "./media-picker";
import { Repeater } from "./repeater";

export type DivisionFormValues = {
  name: string;
  slug: string;
  number: string;
  description: string;
  hero_line: string;
  introduction: string[];
  areas_of_focus: { title: string; description: string }[];
  image_id: string | null;
  display_order: number;
  is_published: boolean;
};

export function DivisionForm({
  action,
  values,
  media,
  isNew,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  values?: DivisionFormValues;
  media: MediaOption[];
  isNew?: boolean;
}) {
  return (
    <ActionForm action={action} submitLabel={isNew ? "Create division" : "Save changes"}>
      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <TextField name="name" label="Name" defaultValue={values?.name} required />
        <TextField name="number" label="Number" defaultValue={values?.number} placeholder="04" required />
      </div>
      <TextField
        name="slug"
        label="Slug"
        defaultValue={values?.slug}
        hint="Used in the address: /businesses/<slug>. Leave empty to create it from the name."
      />
      <TextAreaField name="description" label="Short description" rows={2} defaultValue={values?.description} hint="Shown on cards and in the menu." />
      <TextAreaField name="hero_line" label="Hero line" rows={2} defaultValue={values?.hero_line} hint="One line under the title on the division page." />
      <TextAreaField
        name="introduction"
        label="Introduction"
        rows={6}
        defaultValue={values?.introduction.join("\n\n")}
        hint="Separate paragraphs with a blank line."
      />
      <Repeater
        name="areas_of_focus"
        label="Areas of focus"
        addLabel="Add area of focus"
        columns={[
          { key: "title", label: "Title" },
          { key: "description", label: "Description", type: "textarea" },
        ]}
        defaultValue={values?.areas_of_focus}
      />
      <MediaPicker name="image_id" label="Division image (16:10)" kind="image" options={media} defaultValue={values?.image_id} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="display_order" label="Display order" type="number" min={0} defaultValue={values?.display_order ?? 0} />
      </div>
      <CheckboxField
        name="is_published"
        label="Published"
        hint="Unpublished divisions and their products are hidden on the website."
        defaultChecked={values?.is_published ?? false}
      />
    </ActionForm>
  );
}
