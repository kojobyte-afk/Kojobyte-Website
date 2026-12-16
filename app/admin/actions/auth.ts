"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { logAudit } from "@/lib/admin/audit";
import { fail, ok, zodFail, type ActionResult } from "@/lib/admin/result";

const loginSchema = z.object({
  email: z.email("Enter your email address.").trim(),
  password: z.string().min(1, "Enter your password."),
});

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return /^\/admin\/[a-z0-9/_-]*$/i.test(next) && !next.startsWith("/admin/login") ? next : "/admin/dashboard";
}

export async function signIn(formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return zodFail(parsed.error);

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return fail("Email or password is incorrect.");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    return fail("This account does not have admin access. Contact a Super Admin.");
  }

  await logAudit(supabase, data.user.id, "login", "auth", data.user.id);
  redirect(safeNext(formData.get("next")));
}

export async function signOut(): Promise<void> {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const parsed = z.object({ email: z.email("Enter your email address.").trim() }).safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) return zodFail(parsed.error);
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteOrigin()}/admin/auth/confirm`,
  });
  if (error) console.error("[auth] reset request failed", error.message);
  // Same answer either way, so the form does not reveal which emails have accounts.
  return ok("If that email belongs to an admin account, a reset link is on its way.");
}

const passwordSchema = z
  .object({
    password: z.string().min(12, "Use at least 12 characters.").max(128),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords do not match." });

export async function setPassword(formData: FormData): Promise<ActionResult> {
  const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return zodFail(parsed.error);
  const ctx = await getCurrentAdmin();
  if (!ctx) return fail("Your link has expired. Ask for a new one.");
  const { error } = await ctx.supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(error.message);
  redirect("/admin/dashboard");
}
