import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { describeAudit } from "@/lib/admin/labels";
import { AdminPageHeader, EmptyState, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Audit log" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function AuditPage() {
  const { supabase } = await requireAdminPage("users");
  const { data } = await supabase
    .from("audit_log")
    .select("id, action, table_name, details, created_at, actor:profiles!actor_id(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = data ?? [];

  return (
    <>
      <AdminPageHeader title="Audit log" description="Every create, update, delete, publish, role change and sign-in. Entries cannot be edited or removed." />
      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">When</th>
                <th scope="col" className="px-5 py-3 font-semibold">Who</th>
                <th scope="col" className="px-5 py-3 font-semibold">What</th>
                <th scope="col" className="px-5 py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const actor = a.actor as unknown as { full_name: string | null; email: string } | null;
                const details = (a.details ?? {}) as Record<string, unknown>;
                const extra = Object.entries(details)
                  .filter(([k]) => k !== "name")
                  .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
                  .join(" · ");
                return (
                  <tr key={a.id} className="border-t border-border align-top">
                    <td className="px-5 py-3 whitespace-nowrap text-muted">{formatDate(a.created_at)}</td>
                    <td className="px-5 py-3">{actor?.full_name || actor?.email || "—"}</td>
                    <td className="px-5 py-3 text-text">{describeAudit(a.action, a.table_name, details)}</td>
                    <td className="px-5 py-3 text-xs text-muted">{extra}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState>No entries yet.</EmptyState>
      )}
    </>
  );
}
