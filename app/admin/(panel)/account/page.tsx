import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { ChangeEmailForm, ChangePasswordForm } from "@/components/admin/account-forms";
import { AdminPageHeader, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "My account" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function AccountPage({ searchParams }: PageProps<"/admin/account">) {
  const { admin, supabase } = await requireAdminPage("dashboard");
  const [{ data: userData }, params] = await Promise.all([supabase.auth.getUser(), searchParams]);
  const pendingEmail = userData.user?.new_email || null;
  const confirmed = params.email === "confirmed";

  return (
    <>
      <AdminPageHeader title="My account" description="Your sign-in details for the KOJOBYTE admin." />

      {confirmed ? (
        <p role="status" className="mb-6 max-w-3xl rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          {pendingEmail
            ? `Link confirmed. Now open the link sent to the other address to finish changing your email to ${pendingEmail}.`
            : "Your email change is confirmed. Use your new address the next time you sign in."}
        </p>
      ) : null}

      <div className="grid max-w-3xl gap-6">
        <Panel title="Details">
          <dl className="grid gap-4 text-sm sm:grid-cols-[10rem_1fr]">
            <dt className="font-semibold text-text">Name</dt>
            <dd className="text-muted">{admin.fullName || "Not set (a Super Admin can add it under Users)"}</dd>
            <dt className="font-semibold text-text">Sign-in email</dt>
            <dd className="break-all text-muted">{admin.email}</dd>
            <dt className="font-semibold text-text">Role</dt>
            <dd className="text-muted">{ROLE_LABELS[admin.role]}</dd>
          </dl>
        </Panel>

        <Panel title="Change password">
          <ChangePasswordForm email={admin.email} />
        </Panel>

        <Panel title="Change email">
          {pendingEmail ? (
            <p className="mb-5 rounded-md border border-border bg-background px-4 py-3 text-sm text-muted">
              Waiting for confirmation: <span className="font-semibold text-text">{pendingEmail}</span>. Open the link in the
              email we sent. Until then, keep signing in with {admin.email}.
            </p>
          ) : null}
          <p className="mb-5 text-sm leading-relaxed text-muted">
            We send a confirmation link to the new address, and to your current one as well. Your sign-in email changes once
            the link is confirmed.
          </p>
          <ChangeEmailForm />
        </Panel>
      </div>
    </>
  );
}
