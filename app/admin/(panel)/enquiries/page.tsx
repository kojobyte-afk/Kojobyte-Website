import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { enquiryCategories } from "@/lib/data/company";
import { AdminPageHeader, EmptyState, Pill, formatDate } from "@/components/admin/ui";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Enquiries" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

const STATUSES = ["new", "reviewed", "responded", "archived"] as const;
const statusTone = { new: "accent", reviewed: "primary", responded: "neutral", archived: "muted" } as const;

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { supabase } = await requireAdminPage("enquiries");
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status) ?? null;
  const category = enquiryCategories.find((c) => c === sp.category) ?? null;

  let query = supabase
    .from("enquiries")
    .select("id, full_name, email, category, subject, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  query = status ? query.eq("status", status) : query.neq("status", "archived");
  if (category) query = query.eq("category", category);
  const { data } = await query;
  const rows = data ?? [];

  const href = (next: { status?: string | null; category?: string | null }) => {
    const p = new URLSearchParams();
    const s = next.status === undefined ? status : next.status;
    const c = next.category === undefined ? category : next.category;
    if (s) p.set("status", s);
    if (c) p.set("category", c);
    const q = p.toString();
    return `/admin/enquiries${q ? `?${q}` : ""}`;
  };
  const chip = (active: boolean) =>
    cn("rounded-full border px-3 py-1 text-sm", active ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted hover:text-primary");

  return (
    <>
      <AdminPageHeader title="Enquiries" description="Messages from the contact and early-access forms." />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Status:</span>
        <Link href={href({ status: null })} className={chip(!status)}>
          Open
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s })} className={chip(status === s)}>
            {s[0].toUpperCase() + s.slice(1)}
          </Link>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Category:</span>
        <Link href={href({ category: null })} className={chip(!category)}>
          All
        </Link>
        {enquiryCategories.map((c) => (
          <Link key={c} href={href({ category: c })} className={chip(category === c)}>
            {c}
          </Link>
        ))}
      </div>
      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Received</th>
                <th scope="col" className="px-5 py-3 font-semibold">From</th>
                <th scope="col" className="px-5 py-3 font-semibold">Subject</th>
                <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-border align-top">
                  <td className="px-5 py-4 whitespace-nowrap text-muted">{formatDate(e.created_at)}</td>
                  <td className="px-5 py-4">
                    <span className="font-medium text-text">{e.full_name}</span>
                    <span className="block text-xs text-muted">{e.email}</span>
                  </td>
                  <td className="px-5 py-4">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-primary hover:underline">
                      {e.subject}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-muted">{e.category}</td>
                  <td className="px-5 py-4">
                    <Pill tone={statusTone[e.status as keyof typeof statusTone]}>{e.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState>No enquiries match these filters.</EmptyState>
      )}
    </>
  );
}
