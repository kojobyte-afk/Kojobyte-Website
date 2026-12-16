import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { ROLE_LABELS, type AdminRole } from "@/lib/auth/roles";
import { createServiceClient } from "@/lib/supabase/admin";
import { inviteAdmin, updateAdmin } from "@/app/admin/actions/admin";
import { InviteForm, UserRowForm } from "@/components/admin/misc-forms";
import { AdminPageHeader, Panel, Pill, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Users" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function UsersPage() {
  const { admin, supabase } = await requireAdminPage("users");
  const { data: profiles } = await supabase.from("profiles").select("id, full_name, email, role, is_active, created_at").order("created_at");

  // Sign-in status comes from Supabase Auth (server-only service client).
  const { data: authUsers } = await createServiceClient().auth.admin.listUsers({ perPage: 1000 });
  const auth = new Map((authUsers?.users ?? []).map((u) => [u.id, u]));

  return (
    <>
      <AdminPageHeader
        title="Users"
        description="Invite admins and choose what they can do. Super Admin: everything. Content Admin: businesses, products, media and settings. Enquiry Admin: enquiries only."
      />
      <Panel title="Invite an admin" className="max-w-4xl">
        <InviteForm action={inviteAdmin} />
      </Panel>
      <div className="mt-8 max-w-4xl space-y-4">
        {(profiles ?? []).map((p) => {
          const u = auth.get(p.id);
          const pending = u && !u.last_sign_in_at;
          return (
            <Panel key={p.id}>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="font-semibold text-text">{p.full_name || p.email}</p>
                <span className="text-sm text-muted">{p.email}</span>
                <Pill tone="primary">{ROLE_LABELS[p.role as AdminRole]}</Pill>
                {!p.is_active ? <Pill tone="accent">Deactivated</Pill> : pending ? <Pill>Invitation pending</Pill> : null}
                {p.id === admin.id ? <Pill>You</Pill> : null}
              </div>
              <p className="mb-4 text-xs text-muted">
                Added {formatDate(p.created_at)}
                {u?.last_sign_in_at ? ` · Last sign-in ${formatDate(u.last_sign_in_at)}` : ""}
              </p>
              <UserRowForm action={updateAdmin.bind(null, p.id)} role={p.role} isActive={p.is_active} isSelf={p.id === admin.id} />
            </Panel>
          );
        })}
      </div>
    </>
  );
}
