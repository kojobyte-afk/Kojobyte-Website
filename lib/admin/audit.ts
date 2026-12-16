import "server-only";
import type { createSessionClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createSessionClient>>;
export type AuditAction = "create" | "update" | "delete" | "publish" | "unpublish" | "role_change" | "login";

/** Append an audit entry as the signed-in admin (RLS: actor_id must be the caller). */
export async function logAudit(
  supabase: Client,
  actorId: string,
  action: AuditAction,
  tableName: string,
  recordId: string | null,
  details: Record<string, unknown> = {},
) {
  const { error } = await supabase.from("audit_log").insert({
    actor_id: actorId,
    action,
    table_name: tableName,
    record_id: recordId,
    details,
  });
  if (error) console.error("[audit] failed to write entry", error.message);
}
