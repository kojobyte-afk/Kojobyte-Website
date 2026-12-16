import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { canAccess } from "@/lib/auth/roles";
import { describeAudit } from "@/lib/admin/labels";
import { AdminPageHeader, EmptyState, Panel, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="block rounded-xl border border-border bg-surface p-6 transition-shadow hover:shadow-[0_8px_24px_rgba(5,1,74,0.06)]">
      <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
      <p className="mt-3 font-heading text-4xl font-extrabold text-text">{value}</p>
    </Link>
  );
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin/dashboard">) {
  const { admin, supabase } = await requireAdminPage("dashboard");
  const denied = (await searchParams).denied === "1";
  const content = canAccess(admin.role, "content");
  const enquiries = canAccess(admin.role, "enquiries");
  const superAdmin = admin.role === "super_admin";

  const head = { count: "exact" as const, head: true };
  const [products, divisions, newEnquiries] = await Promise.all([
    content ? supabase.from("products").select("id", head).eq("is_published", true).then((r) => r.count ?? 0) : 0,
    content ? supabase.from("business_divisions").select("id", head).eq("is_published", true).then((r) => r.count ?? 0) : 0,
    enquiries ? supabase.from("enquiries").select("id", head).eq("status", "new").then((r) => r.count ?? 0) : 0,
  ]);

  const activity = superAdmin
    ? (
        await supabase
          .from("audit_log")
          .select("id, action, table_name, details, created_at, actor:profiles!actor_id(full_name, email)")
          .order("created_at", { ascending: false })
          .limit(10)
      ).data ?? []
    : [];

  const recentContent = content && !superAdmin
    ? (
        await supabase
          .from("products")
          .select("id, name, updated_at")
          .order("updated_at", { ascending: false })
          .limit(6)
      ).data ?? []
    : [];

  const recentEnquiries = enquiries && !superAdmin
    ? (
        await supabase
          .from("enquiries")
          .select("id, full_name, subject, category, created_at")
          .eq("status", "new")
          .order("created_at", { ascending: false })
          .limit(6)
      ).data ?? []
    : [];

  return (
    <>
      <AdminPageHeader title={`Welcome${admin.fullName ? `, ${admin.fullName.split(" ")[0]}` : ""}`} description="An overview of the website." />
      {denied ? (
        <p role="alert" className="mb-6 rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium text-accent">
          Your role does not have access to that page.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {content ? <Stat label="Published products" value={products} href="/admin/products" /> : null}
        {content ? <Stat label="Published divisions" value={divisions} href="/admin/businesses" /> : null}
        {enquiries ? <Stat label="New enquiries" value={newEnquiries} href="/admin/enquiries?status=new" /> : null}
      </div>

      {superAdmin ? (
        <Panel title="Recent activity" className="mt-8">
          {activity.length ? (
            <ul className="divide-y divide-border">
              {activity.map((a) => {
                const actor = a.actor as unknown as { full_name: string | null; email: string } | null;
                return (
                  <li key={a.id} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-text">
                      <span className="font-semibold">{actor?.full_name || actor?.email || "Unknown"}</span>{" "}
                      {lowerFirst(describeAudit(a.action, a.table_name, a.details as Record<string, unknown>))}
                    </span>
                    <span className="text-xs text-muted">{formatDate(a.created_at)}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState>No activity yet.</EmptyState>
          )}
        </Panel>
      ) : null}

      {recentContent.length ? (
        <Panel title="Recently updated products" className="mt-8">
          <ul className="divide-y divide-border">
            {recentContent.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                <Link href={`/admin/products/${p.id}`} className="font-semibold text-primary hover:underline">
                  {p.name}
                </Link>
                <span className="text-xs text-muted">{formatDate(p.updated_at)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      {enquiries && !superAdmin ? (
        <Panel title="New enquiries" className="mt-8">
          {recentEnquiries.length ? (
            <ul className="divide-y divide-border">
              {recentEnquiries.map((e) => (
                <li key={e.id} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-primary hover:underline">
                    {e.subject} — {e.full_name}
                  </Link>
                  <span className="text-xs text-muted">{formatDate(e.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState>No new enquiries.</EmptyState>
          )}
        </Panel>
      ) : null}
    </>
  );
}

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
