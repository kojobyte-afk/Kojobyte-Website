"use client";

import { useId, useState } from "react";
import { Field, inputClass } from "./form";

type ColumnDef = { key: string; label: string; type?: "text" | "textarea" | "checkbox" };
type Row = Record<string, string | boolean>;

/**
 * Editable list of rows (e.g. product features, areas of focus).
 * Serialised as a JSON array into a hidden input.
 */
export function Repeater({
  name,
  label,
  columns,
  defaultValue = [],
  addLabel = "Add item",
  hint,
}: {
  name: string;
  label: string;
  columns: ColumnDef[];
  defaultValue?: Row[];
  addLabel?: string;
  hint?: string;
}) {
  const uid = useId();
  const blank = (): Row => Object.fromEntries(columns.map((c) => [c.key, c.type === "checkbox" ? false : ""]));
  const [rows, setRows] = useState<(Row & { _k: string })[]>(() =>
    defaultValue.map((r, i) => ({ ...blank(), ...r, _k: `${uid}-${i}` })),
  );
  const [counter, setCounter] = useState(defaultValue.length);
  const update = (k: string, key: string, value: string | boolean) =>
    setRows((cur) => cur.map((r) => (r._k === k ? { ...r, [key]: value } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((cur) => {
      const j = i + d;
      if (j < 0 || j >= cur.length) return cur;
      const next = [...cur];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const serialised = JSON.stringify(rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== "_k"))));
  return (
    <Field label={label} name={name} hint={hint}>
      <input type="hidden" name={name} value={serialised} />
      <ol className="mt-2 space-y-3">
        {rows.map((row, i) => (
          <li key={row._k} className="rounded-lg border border-border bg-background p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1.6fr]">
              {columns.map((c) =>
                c.type === "checkbox" ? (
                  <label key={c.key} className="flex items-center gap-2 text-sm font-medium text-text sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={Boolean(row[c.key])}
                      onChange={(e) => update(row._k, c.key, e.target.checked)}
                      className="size-4 accent-primary"
                    />
                    {c.label}
                  </label>
                ) : (
                  <label key={c.key} className="block text-xs font-semibold text-muted">
                    {c.label}
                    {c.type === "textarea" ? (
                      <textarea
                        rows={2}
                        value={String(row[c.key] ?? "")}
                        onChange={(e) => update(row._k, c.key, e.target.value)}
                        className={inputClass}
                      />
                    ) : (
                      <input
                        value={String(row[c.key] ?? "")}
                        onChange={(e) => update(row._k, c.key, e.target.value)}
                        className={inputClass}
                      />
                    )}
                  </label>
                ),
              )}
            </div>
            <div className="mt-3 flex gap-4 text-sm">
              <button type="button" onClick={() => move(i, -1)} className="text-muted hover:text-primary">
                Move up
              </button>
              <button type="button" onClick={() => move(i, 1)} className="text-muted hover:text-primary">
                Move down
              </button>
              <button
                type="button"
                onClick={() => setRows((cur) => cur.filter((r) => r._k !== row._k))}
                className="font-medium text-accent"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => {
          setRows((cur) => [...cur, { ...blank(), _k: `${uid}-n${counter}` }]);
          setCounter((c) => c + 1);
        }}
        className="mt-3 rounded-md border border-dashed border-primary/40 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5"
      >
        + {addLabel}
      </button>
    </Field>
  );
}
