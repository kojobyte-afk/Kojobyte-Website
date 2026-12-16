"use client";

import { useActionState, useId } from "react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { enquiryCategories, type EnquiryCategory } from "@/lib/data/company";
import type { EnquiryField, EnquiryFormState } from "@/lib/validation/enquiry";
import { buttonClasses } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";

const initialState: EnquiryFormState = { status: "idle" };

const inputClass =
  "mt-2 block w-full rounded-md border border-border bg-surface px-4 py-3 text-base text-text placeholder:text-muted/70 transition-colors focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-primary aria-[invalid=true]:border-accent";

export function ContactForm({
  defaultCategory = "General enquiry",
  lockCategory = false,
  defaultSubject = "",
  submitLabel = "Send enquiry",
}: {
  defaultCategory?: EnquiryCategory;
  lockCategory?: boolean;
  defaultSubject?: string;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState);
  const uid = useId();

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-8">
        <span className="flex size-10 items-center justify-center rounded-full bg-primary text-white">
          <CheckIcon />
        </span>
        <p className="mt-5 font-heading text-xl font-bold text-text">Enquiry sent</p>
        <p className="mt-2 leading-relaxed text-muted">{state.message}</p>
      </div>
    );
  }

  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};
  const field = (name: EnquiryField) => ({
    id: `${uid}-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `${uid}-${name}-error` : undefined,
  });
  const errorText = (name: EnquiryField) =>
    err[name] ? (
      <p id={`${uid}-${name}-error`} className="mt-1.5 text-sm font-medium text-accent">
        {err[name]}
      </p>
    ) : null;
  const label = (name: EnquiryField, text: string, optional = false) => (
    <label htmlFor={`${uid}-${name}`} className="text-sm font-semibold text-text">
      {text}
      {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
    </label>
  );

  return (
    <form action={formAction} noValidate className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      {state.status === "error" && state.message ? (
        <p role="alert" className="mb-6 rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium text-accent">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {label("fullName", "Full name")}
          <input {...field("fullName")} type="text" autoComplete="name" required defaultValue={v.fullName} className={inputClass} />
          {errorText("fullName")}
        </div>
        <div>
          {label("email", "Email")}
          <input {...field("email")} type="email" autoComplete="email" required defaultValue={v.email} className={inputClass} />
          {errorText("email")}
        </div>
        <div>
          {label("phone", "Phone", true)}
          <input {...field("phone")} type="tel" autoComplete="tel" defaultValue={v.phone} className={inputClass} />
          {errorText("phone")}
        </div>
        <div className="sm:col-span-2">
          {label("category", "Enquiry type")}
          {lockCategory ? (
            <>
              <input type="hidden" name="category" value={defaultCategory} />
              <p id={`${uid}-category`} className={cn(inputClass, "bg-background text-muted")}>
                {defaultCategory}
              </p>
            </>
          ) : (
            <select {...field("category")} defaultValue={v.category ?? defaultCategory} className={inputClass}>
              {enquiryCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          {errorText("category")}
        </div>
        <div className="sm:col-span-2">
          {label("subject", "Subject")}
          <input {...field("subject")} type="text" required defaultValue={v.subject ?? defaultSubject} className={inputClass} />
          {errorText("subject")}
        </div>
        <div className="sm:col-span-2">
          {label("message", "Message")}
          <textarea {...field("message")} rows={6} required defaultValue={v.message} className={cn(inputClass, "resize-y")} />
          {errorText("message")}
        </div>
        {/* Honeypot — hidden from people and assistive technology. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${uid}-website`}>Leave this field empty</label>
          <input id={`${uid}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted">
          We use your details only to respond to your enquiry. See our{" "}
          <a href="/privacy-policy" className="font-medium text-primary underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </p>
        <button type="submit" disabled={pending} className={buttonClasses("primary", "shrink-0")}>
          {pending ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
