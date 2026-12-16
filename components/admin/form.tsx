"use client";

import { createContext, useContext, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/admin/result";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const FieldErrors = createContext<Record<string, string>>({});

/**
 * Form wrapper for admin server actions. Submits without resetting the form
 * (so typed values survive validation errors) and shows the result.
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Save changes",
  pendingLabel = "Saving…",
  className,
  confirm,
  secondary,
  onSuccess,
  submitVariant = "primary",
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children?: React.ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  className?: string;
  /** Ask before submitting (e.g. for deletes). */
  confirm?: string;
  secondary?: React.ReactNode;
  onSuccess?: (result: ActionResult, form: HTMLFormElement) => void;
  submitVariant?: "primary" | "outline" | "danger";
}) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      noValidate
      className={cn("space-y-6", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        startTransition(async () => {
          const r = await action(data);
          setResult(r);
          if (r.ok) onSuccess?.(r, form);
        });
      }}
    >
      <FieldErrors value={result?.fieldErrors ?? {}}>{children}</FieldErrors>
      {result?.message ? (
        <p
          role={result.ok ? "status" : "alert"}
          className={cn(
            "rounded-md border px-4 py-3 text-sm font-medium",
            result.ok ? "border-primary/20 bg-primary/5 text-primary" : "border-accent/30 bg-accent/5 text-accent",
          )}
        >
          {result.message}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className={
            submitVariant === "danger"
              ? "inline-flex items-center justify-center rounded-md border border-accent px-5 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-white disabled:opacity-60"
              : buttonClasses(submitVariant)
          }
        >
          {pending ? pendingLabel : submitLabel}
        </button>
        {secondary}
      </div>
    </form>
  );
}

export function useFieldError(name: string): string | undefined {
  return useContext(FieldErrors)[name];
}

export const inputClass =
  "mt-1.5 block w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none aria-[invalid=true]:border-accent";

export function Field({
  label,
  name,
  hint,
  children,
  className,
}: {
  label: string;
  name: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const error = useFieldError(name);
  return (
    <div className={className}>
      <label htmlFor={`f-${name}`} className="text-sm font-semibold text-text">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      {error ? <p className="mt-1 text-xs font-medium text-accent">{error}</p> : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "name"> & {
  name: string;
  label: string;
  hint?: React.ReactNode;
  fieldClassName?: string;
};

export function TextField({ name, label, hint, fieldClassName, className, ...rest }: InputProps) {
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint} className={fieldClassName}>
      <input id={`f-${name}`} name={name} aria-invalid={error ? true : undefined} className={cn(inputClass, className)} {...rest} />
    </Field>
  );
}

export function TextAreaField({
  name,
  label,
  hint,
  fieldClassName,
  className,
  ...rest
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> & {
  name: string;
  label: string;
  hint?: React.ReactNode;
  fieldClassName?: string;
}) {
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint} className={fieldClassName}>
      <textarea
        id={`f-${name}`}
        name={name}
        rows={4}
        aria-invalid={error ? true : undefined}
        className={cn(inputClass, "resize-y", className)}
        {...rest}
      />
    </Field>
  );
}

export function SelectField({
  name,
  label,
  hint,
  options,
  fieldClassName,
  ...rest
}: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name"> & {
  name: string;
  label: string;
  hint?: React.ReactNode;
  options: { value: string; label: string }[];
  fieldClassName?: string;
}) {
  const error = useFieldError(name);
  return (
    <Field label={label} name={name} hint={hint} className={fieldClassName}>
      <select id={`f-${name}`} name={name} aria-invalid={error ? true : undefined} className={inputClass} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function CheckboxField({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={`f-${name}`}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 rounded border-border accent-primary"
      />
      <div>
        <label htmlFor={`f-${name}`} className="text-sm font-semibold text-text">
          {label}
        </label>
        {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}
