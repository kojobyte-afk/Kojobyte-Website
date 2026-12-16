"use server";

import { headers } from "next/headers";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { CONTENT_TAG } from "@/lib/content/queries";
import { requireAdminAction } from "@/lib/auth/admin";
import { ADMIN_ROLES, ROLE_LABELS, type AdminRole } from "@/lib/auth/roles";
import { logAudit } from "@/lib/admin/audit";
import { dbFail, fail, fd, handleActionError, ok, zodFail, type ActionResult } from "@/lib/admin/result";
import { createServiceClient } from "@/lib/supabase/admin";
import { httpsUrlOrEmpty, optionalUuid } from "@/lib/validation/admin";

// ---------------------------------------------------------------------------
// Enquiries
// ---------------------------------------------------------------------------

const ENQUIRY_STATUSES = ["new", "reviewed", "responded", "archived"] as const;

export async function setEnquiryStatus(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("enquiries");
    const status = z.enum(ENQUIRY_STATUSES).safeParse(fd.str(formData, "status"));
    if (!status.success) return fail("Choose a status.");
    const { data, error } = await supabase.from("enquiries").update({ status: status.data }).eq("id", id).select("subject").maybeSingle();
    if (error) return dbFail(error, "enquiry");
    if (!data) return fail("This enquiry no longer exists.");
    await logAudit(supabase, admin.id, "update", "enquiries", id, { name: data.subject, status: status.data });
    refresh();
    return ok(`Marked as ${status.data}.`);
  } catch (e) {
    return handleActionError(e);
  }
}

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------

const settingsSchema = z.object({
  company_name: z.string().trim().min(2, "Required.").max(120),
  tagline: z.string().trim().max(160),
  company_description: z.string().trim().min(10, "Add a short company description.").max(600),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  phone: z.string().trim().max(30),
  phone_e164: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+\d{7,15}$/.test(v), "Use international format, e.g. +233505916992."),
  email: z
    .string()
    .trim()
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email or leave empty."),
  social_links: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Each link needs a label.").max(40),
        url: z.string().trim().regex(/^https:\/\/\S+\.\S+$/, "Each link must start with https://"),
      }),
    )
    .max(10),
  site_url: httpsUrlOrEmpty.refine((v) => v !== null, "Required."),
  seo_description: z.string().trim().min(20, "Add a description of at least 20 characters.").max(300),
  footer_description: z.string().trim().max(300),
  logo_id: optionalUuid,
  favicon_id: optionalUuid,
  privacy_policy: z.string().max(30000),
  terms: z.string().max(30000),
  show_news: z.boolean(),
  show_careers: z.boolean(),
});

export async function saveSettings(formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const parsed = settingsSchema.safeParse({
      company_name: fd.str(formData, "company_name"),
      tagline: fd.str(formData, "tagline"),
      company_description: fd.str(formData, "company_description"),
      city: fd.str(formData, "city"),
      country: fd.str(formData, "country"),
      phone: fd.str(formData, "phone"),
      phone_e164: fd.str(formData, "phone_e164"),
      email: fd.str(formData, "email"),
      social_links: fd.json(formData, "social_links") ?? [],
      site_url: fd.str(formData, "site_url"),
      seo_description: fd.str(formData, "seo_description"),
      footer_description: fd.str(formData, "footer_description"),
      logo_id: fd.str(formData, "logo_id"),
      favicon_id: fd.str(formData, "favicon_id"),
      privacy_policy: String(formData.get("privacy_policy") ?? "").trim(),
      terms: String(formData.get("terms") ?? "").trim(),
      show_news: fd.bool(formData, "show_news"),
      show_careers: fd.bool(formData, "show_careers"),
    });
    if (!parsed.success) return zodFail(parsed.error);
    const v = parsed.data;

    const { data: existing } = await supabase.from("site_settings").select("key, value").in("key", ["company", "contact", "seo", "footer"]);
    const prev = (key: string) => ((existing ?? []).find((r) => r.key === key)?.value ?? {}) as Record<string, unknown>;
    const rows = [
      { key: "company", value: { ...prev("company"), name: v.company_name, tagline: v.tagline, description: v.company_description } },
      {
        key: "contact",
        value: { ...prev("contact"), city: v.city, country: v.country, phone: v.phone, phone_e164: v.phone_e164 || null, email: v.email || null },
      },
      { key: "social_links", value: v.social_links },
      { key: "seo", value: { ...prev("seo"), site_url: v.site_url, description: v.seo_description } },
      { key: "footer", value: { ...prev("footer"), description: v.footer_description } },
      { key: "logo", value: { media_id: v.logo_id } },
      { key: "favicon", value: { media_id: v.favicon_id } },
      // Empty string (not SQL NULL: the column is NOT NULL) = show the draft text.
      { key: "privacy_policy", value: v.privacy_policy },
      { key: "terms", value: v.terms },
      { key: "show_news", value: v.show_news },
      { key: "show_careers", value: v.show_careers },
    ].map((r) => ({ ...r, is_public: true }));

    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) return dbFail(error, "setting");
    await logAudit(supabase, admin.id, "update", "site_settings", null, { keys: rows.map((r) => r.key) });
    updateTag(CONTENT_TAG);
    return ok("Settings saved. The website is updated.");
  } catch (e) {
    return handleActionError(e);
  }
}

// ---------------------------------------------------------------------------
// Users (Super Admin only)
// ---------------------------------------------------------------------------

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

const inviteSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  full_name: z.string().trim().min(2, "Add the person's name.").max(120),
  role: z.enum(ADMIN_ROLES as [AdminRole, ...AdminRole[]]),
});

export async function inviteAdmin(formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("users");
    const parsed = inviteSchema.safeParse({ email: formData.get("email"), full_name: formData.get("full_name"), role: formData.get("role") });
    if (!parsed.success) return zodFail(parsed.error);
    const { email, full_name, role } = parsed.data;

    const { data: existing } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
    if (existing) return fail("That person already has an admin account.", { email: "Already an admin." });

    const service = createServiceClient();
    const { data, error } = await service.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${await origin()}/admin/auth/confirm`,
      data: { full_name },
    });
    if (error || !data.user) {
      console.error("[users] invite failed", error?.message);
      return fail(error?.message?.includes("already") ? "That email already has an account." : "Could not send the invitation. Check the email settings and try again.");
    }
    const { error: profileError } = await service
      .from("profiles")
      .insert({ id: data.user.id, email, full_name, role, is_active: true });
    if (profileError) {
      await service.auth.admin.deleteUser(data.user.id);
      return dbFail(profileError, "user");
    }
    await logAudit(supabase, admin.id, "create", "profiles", data.user.id, { name: full_name, role });
    refresh();
    return ok(`Invitation sent to ${email}.`);
  } catch (e) {
    return handleActionError(e);
  }
}

export async function updateAdmin(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("users");
    const role = z.enum(ADMIN_ROLES as [AdminRole, ...AdminRole[]]).safeParse(fd.str(formData, "role"));
    if (!role.success) return fail("Choose a role.");
    const isActive = fd.bool(formData, "is_active");

    const { data: target } = await supabase.from("profiles").select("full_name, email, role, is_active").eq("id", id).maybeSingle();
    if (!target) return fail("This user no longer exists.");
    if (id === admin.id && (role.data !== "super_admin" || !isActive)) {
      return fail("You cannot remove your own Super Admin access. Ask another Super Admin.");
    }
    if (target.role === "super_admin" && target.is_active && (role.data !== "super_admin" || !isActive)) {
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "super_admin")
        .eq("is_active", true);
      if ((count ?? 0) <= 1) return fail("There must always be at least one active Super Admin.");
    }

    const { error } = await supabase.from("profiles").update({ role: role.data, is_active: isActive }).eq("id", id);
    if (error) return dbFail(error, "user");

    // Deactivated admins are also blocked from signing in.
    if (target.is_active !== isActive) {
      const service = createServiceClient();
      await service.auth.admin.updateUserById(id, { ban_duration: isActive ? "none" : "876000h" });
    }

    const name = target.full_name || target.email;
    if (target.role !== role.data) {
      await logAudit(supabase, admin.id, "role_change", "profiles", id, { name, from: target.role, to: role.data });
    }
    if (target.is_active !== isActive) {
      await logAudit(supabase, admin.id, "update", "profiles", id, { name, is_active: isActive });
    }
    refresh();
    return ok(`${name}: ${ROLE_LABELS[role.data]}, ${isActive ? "active" : "deactivated"}.`);
  } catch (e) {
    return handleActionError(e);
  }
}
