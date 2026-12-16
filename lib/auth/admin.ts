import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import { canAccess, type AdminArea, type AdminRole } from "./roles";

export type AdminUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: AdminRole;
};

/**
 * The signed-in, active admin — or null. Verifies the session JWT with
 * Supabase Auth and reads the admin's own profile row (RLS-protected).
 */
export const getCurrentAdmin = cache(async function getCurrentAdmin(): Promise<{
  admin: AdminUser;
  supabase: Awaited<ReturnType<typeof createSessionClient>>;
} | null> {
  const supabase = await createSessionClient();
  const { data: claimsData, error } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (error || !userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (!profile || !profile.is_active) return null;

  return {
    supabase,
    admin: { id: profile.id, email: profile.email, fullName: profile.full_name, role: profile.role as AdminRole },
  };
});

/** For admin pages: redirect to login (no session) or the dashboard (wrong role). */
export async function requireAdminPage(area: AdminArea) {
  const ctx = await getCurrentAdmin();
  if (!ctx) redirect("/admin/login");
  if (!canAccess(ctx.admin.role, area)) redirect("/admin/dashboard?denied=1");
  return ctx;
}

export class AdminAuthError extends Error {}

/** For server actions: never trust the client — check the session and role again. */
export async function requireAdminAction(area: AdminArea) {
  const ctx = await getCurrentAdmin();
  if (!ctx) throw new AdminAuthError("Your session has ended. Please sign in again.");
  if (!canAccess(ctx.admin.role, area)) throw new AdminAuthError("You do not have permission to do this.");
  return ctx;
}
