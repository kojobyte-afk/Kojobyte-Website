"use client";

/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary library items */
import { useState } from "react";
import type { MediaOption } from "@/lib/admin/media";
import { Field, inputClass, useFieldError } from "./form";

export function MediaThumb({ option, className = "h-16 w-24" }: { option: MediaOption | undefined; className?: string }) {
  if (!option) {
    return <div className={`${className} rounded-md border border-dashed border-border bg-background`} aria-hidden="true" />;
  }
  return (
    <div className={`${className} relative overflow-hidden rounded-md border border-border bg-navy`}>
      {option.previewUrl ? <img src={option.previewUrl} alt="" className="h-full w-full object-cover" /> : null}
      {option.kind === "video" ? (
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold tracking-wider text-white uppercase">
          ▶ Video
        </span>
      ) : null}
    </div>
  );
}

/** Pick one item from the media library, with a live preview before saving. */
export function MediaPicker({
  name,
  label,
  kind,
  options,
  defaultValue,
  hint,
}: {
  name: string;
  label: string;
  kind: "image" | "video";
  options: MediaOption[];
  defaultValue?: string | null;
  hint?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const choices = options.filter((o) => o.kind === kind);
  const selected = choices.find((o) => o.id === value);
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint ?? (choices.length ? undefined : `No ${kind}s in the media library yet.`)}>
      <div className="mt-1.5 flex items-center gap-3">
        <MediaThumb option={selected} />
        <select
          id={`f-${name}`}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={error ? true : undefined}
          className={inputClass + " mt-0"}
        >
          <option value="">None</option>
          {choices.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </Field>
  );
}

/** Pick several images (ordered) — serialised as a JSON array of ids. */
export function GalleryPicker({
  name,
  label,
  options,
  defaultValue = [],
}: {
  name: string;
  label: string;
  options: MediaOption[];
  defaultValue?: string[];
}) {
  const images = options.filter((o) => o.kind === "image");
  const [ids, setIds] = useState<string[]>(defaultValue.filter((id) => images.some((o) => o.id === id)));
  const remaining = images.filter((o) => !ids.includes(o.id));
  const move = (i: number, d: -1 | 1) =>
    setIds((cur) => {
      const next = [...cur];
      const j = i + d;
      if (j < 0 || j >= next.length) return cur;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  return (
    <Field label={label} name={name}>
      <input type="hidden" name={name} value={JSON.stringify(ids)} />
      <ul className="mt-2 space-y-2">
        {ids.map((id, i) => {
          const o = images.find((x) => x.id === id);
          return (
            <li key={id} className="flex items-center gap-3 rounded-md border border-border bg-background p-2">
              <MediaThumb option={o} className="h-12 w-20" />
              <span className="flex-1 truncate text-sm">{o?.label}</span>
              <button type="button" onClick={() => move(i, -1)} className="px-2 text-sm text-muted hover:text-primary" aria-label="Move up">
                ↑
              </button>
              <button type="button" onClick={() => move(i, 1)} className="px-2 text-sm text-muted hover:text-primary" aria-label="Move down">
                ↓
              </button>
              <button type="button" onClick={() => setIds((cur) => cur.filter((x) => x !== id))} className="px-2 text-sm font-medium text-accent">
                Remove
              </button>
            </li>
          );
        })}
      </ul>
      {remaining.length ? (
        <select
          aria-label={`Add to ${label}`}
          className={inputClass}
          value=""
          onChange={(e) => e.target.value && setIds((cur) => [...cur, e.target.value])}
        >
          <option value="">Add an image…</option>
          {remaining.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      ) : ids.length === 0 ? (
        <p className="mt-1 text-xs text-muted">No images in the media library yet.</p>
      ) : null}
    </Field>
  );
}
