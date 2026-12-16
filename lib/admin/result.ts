import { z } from "zod";
import { AdminAuthError } from "@/lib/auth/admin";

export type ActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export const ok = (message = "Saved."): ActionResult => ({ ok: true, message });
export const fail = (message: string, fieldErrors?: Record<string, string>): ActionResult => ({
  ok: false,
  message,
  fieldErrors,
});

export function zodFail(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fail("Please check the highlighted fields.", fieldErrors);
}

/** Turn thrown errors into a safe message; rethrow Next.js redirects. */
export function handleActionError(error: unknown): ActionResult {
  if (error instanceof AdminAuthError) return fail(error.message);
  if (error && typeof error === "object" && "digest" in error) throw error; // redirect() / notFound()
  console.error("[admin action]", error);
  return fail("Something went wrong. Please try again.");
}

/** Map a Postgres error to a friendly message. */
export function dbFail(error: { code?: string; message: string }, what = "record"): ActionResult {
  if (error.code === "23505") return fail(`Another ${what} already uses that value (it must be unique).`, { slug: "Already in use." });
  if (error.code === "23503") return fail(`This ${what} is still referenced elsewhere and cannot be removed.`);
  if (error.code === "23514") return fail(`A value is not allowed: ${error.message}`);
  if (error.code === "42501") return fail("You do not have permission to do this.");
  console.error("[admin db]", error);
  return fail("The database rejected the change. Please try again.");
}

export const fd = {
  str: (f: FormData, k: string) => String(f.get(k) ?? "").trim(),
  opt: (f: FormData, k: string) => {
    const v = String(f.get(k) ?? "").trim();
    return v === "" ? null : v;
  },
  bool: (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true",
  int: (f: FormData, k: string) => {
    const n = Number.parseInt(String(f.get(k) ?? ""), 10);
    return Number.isFinite(n) ? n : 0;
  },
  json: (f: FormData, k: string): unknown => {
    try {
      return JSON.parse(String(f.get(k) ?? "null"));
    } catch {
      return null;
    }
  },
};
