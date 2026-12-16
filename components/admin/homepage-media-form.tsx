"use client";

import type { ActionResult } from "@/lib/admin/result";
import type { MediaOption } from "@/lib/admin/media";
import { ActionForm } from "./form";
import { MediaPicker } from "./media-picker";

export type SlotDef = { slot: string; label: string; section: string; kind: "image" | "video"; ratio: string };

export function HomepageMediaForm({
  action,
  slots,
  values,
  media,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  slots: SlotDef[];
  values: Record<string, string | null>;
  media: MediaOption[];
}) {
  const sections = [...new Set(slots.map((s) => s.section))];
  return (
    <ActionForm action={action} submitLabel="Save homepage media">
      {sections.map((section) => (
        <fieldset key={section} className="rounded-lg border border-border p-5">
          <legend className="px-2 font-heading text-sm font-bold text-text">{section}</legend>
          <div className="grid gap-5 lg:grid-cols-2">
            {slots
              .filter((s) => s.section === section)
              .map((s) => (
                <MediaPicker
                  key={s.slot}
                  name={s.slot}
                  label={`${s.label} · ${s.kind} ${s.ratio}`}
                  kind={s.kind}
                  options={media}
                  defaultValue={values[s.slot]}
                />
              ))}
          </div>
        </fieldset>
      ))}
    </ActionForm>
  );
}
