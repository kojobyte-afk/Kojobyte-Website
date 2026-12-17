"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdminAction } from "@/lib/auth/admin";
import { siteOrigin } from "@/lib/auth/origin";
import { logAudit } from "@/lib/admin/audit";
import { fail, handleActionError, ok, zodFail, type ActionResult } from "@/lib/admin/result";
import { createPublicClient } from "@/lib/supabase/public";

// Every admin may manage their own sign-in details, so these use the "dashboard" area.

/**
 * Check the admin's current password without touching their session: a separate,
 * cookie-less client signs in and is signed straight out again.
 */
async function currentPasswordIsValid(email: string, password: string): Promise<boolean> {
  const probe = createPublicClient();
  const { data, error } = await probe.auth.signInWithPassword({ email, password });
  if (error || !data.session) return false;
  await probe.auth.signOut({ scope: "local" });
  return true;
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    password: z.string().min(12, "Use at least 12 characters.").max(128, "Use at most 128 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords do not match." })
  .refine((v) => v.password !== v.current, { path: ["password"], message: "Choose a password you have not used here." });

export async function changePassword(formData: FormData): Promise<ActionResult> {
  try {
    const parsed = passwordSchema.safeParse({
      current: formData.get("current"),
      password: formData.get("password"),
      confirm: formData.get("confirm"),
    });
    if (!parsed.success) return zodFail(parsed.error);

    const { admin, supabase } = await requireAdminAction("dashboard");
    if (!(await currentPasswordIsValid(admin.email, parsed.data.current))) {
      return fail("Your current password is incorrect.", { current: "Incorrect password." });
    }

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
      if (error.code === "weak_password") return fail(error.message, { password: "Choose a stronger password." });
      console.error("[account] password change failed", error.message);
      return fail("Your password could not be changed. Please try again.");
    }

    // Sign out any other browsers or devices that were using the old password.
    await supabase.auth.signOut({ scope: "others" });
    await logAudit(supabase, admin.id, "update", "auth", admin.id, { field: "password" });
    return ok("Your password has been changed. Other devices have been signed out.");
  } catch (error) {
    return handleActionError(error);
  }
}

// Field names differ from the password form's, so the two forms on one page never share ids.
const emailSchema = z.object({
  new_email: z.email("Enter a valid email address.").trim().toLowerCase(),
  email_password: z.string().min(1, "Enter your current password."),
});

export async function changeEmail(formData: FormData): Promise<ActionResult> {
  try {
    const parsed = emailSchema.safeParse({
      new_email: formData.get("new_email"),
      email_password: formData.get("email_password"),
    });
    if (!parsed.success) return zodFail(parsed.error);

    const { admin, supabase } = await requireAdminAction("dashboard");
    const newEmail = parsed.data.new_email;
    if (newEmail === admin.email.toLowerCase()) {
      return fail("That is already your sign-in email.", { new_email: "Enter a different address." });
    }
    if (!(await currentPasswordIsValid(admin.email, parsed.data.email_password))) {
      return fail("Your current password is incorrect.", { email_password: "Incorrect password." });
    }

    const { error } = await supabase.auth.updateUser(
      { email: newEmail },
      { emailRedirectTo: `${await siteOrigin()}/admin/auth/confirm` },
    );
    if (error) {
      if (error.code === "email_exists") return fail("Another account already uses that email.", { new_email: "Already in use." });
      if (error.code === "over_email_send_rate_limit") return fail("Too many emails were sent recently. Please wait a while and try again.");
      console.error("[account] email change failed", error.code, error.message);
      return fail("The confirmation email could not be sent. Check the email (SMTP) settings in Supabase, then try again.");
    }

    await logAudit(supabase, admin.id, "update", "auth", admin.id, { field: "email", requested: newEmail });
    refresh();
    return ok(
      `Almost done: open the confirmation link sent to ${newEmail}. If a link was also sent to ${admin.email}, open that one too. Your email changes once confirmed.`,
    );
  } catch (error) {
    return handleActionError(error);
  }
}
