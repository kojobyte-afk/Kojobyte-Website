import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { buttonClasses } from "@/components/ui/button";
import { AdminPageHeader, EmptyState, Pill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Businesses" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function AdminBusinessesPage() {
  const { supabase } = await requireAdminPage("content");
  const { data } = await supabase
    .from("business_divisions")
    .select("id, name, slug, number, is_published, display_order, products(count)")
    .order("display_order");
  const rows = (data ?? []) as unknown as {
    id: string;
    name: string;
    slug: string;
    number: string;
    is_published: boolean;
    products: { count: number }[];
  }[];

  return (
    <>
      <AdminPageHeader
        title="Businesses"
        description="The business divisions shown on the website. Unpublished divisions are hidden, together with their products."
        actions={
          <Link href="/admin/businesses/new" className={buttonClasses("primary")}>
            New division
          </Link>
        }
      />
      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Division</th>
                <th scope="col" className="px-5 py-3 font-semibold">Address</th>
                <th scope="col" className="px-5 py-3 font-semibold">Products</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-t border-border">
                  <td className="px-5 py-4">
                    <Link href={`/admin/businesses/${d.id}`} className="font-semibold text-primary hover:underline">
                      {d.number} {d.name}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-muted">/businesses/{d.slug}</td>
                  <td className="px-5 py-4 text-muted">{d.products?.[0]?.count ?? 0}</td>
                  <td className="px-5 py-4">
                    {d.is_published ? <Pill tone="primary">Published</Pill> : <Pill>Draft</Pill>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState>No divisions yet.</EmptyState>
      )}
    </>
  );
}
