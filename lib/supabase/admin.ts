import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, assertSupabaseEnv } from "./env";

/**
 * Service-role client. Bypasses Row Level Security, so it is server-only and
 * used only after the caller has validated input (e.g. the contact form).
 * Never import this from a Client Component.
 */
export function createServiceClient() {
  assertSupabaseEnv();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set (server only).");
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
