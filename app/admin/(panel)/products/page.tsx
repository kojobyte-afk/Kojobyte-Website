import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { buttonClasses } from "@/components/ui/button";
import { AdminPageHeader, EmptyState, Pill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Products" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function AdminProductsPage() {
  const { supabase } = await requireAdminPage("content");
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, status, external_url, is_published, display_order, division:business_divisions(name, display_order)")
    .order("display_order");
  const rows = (data ?? []) as unknown as {
    id: string;
    name: string;
    slug: string;
    status: string;
    external_url: string | null;
    is_published: boolean;
    division: { name: string } | null;
  }[];

  return (
    <>
      <AdminPageHeader
        title="Products"
        description="Each product has a page on the website and can link out to its live platform."
        actions={
          <Link href="/admin/products/new" className={buttonClasses("primary")}>
            New product
          </Link>
        }
      />
      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-background text-xs tracking-wider text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Product</th>
                <th scope="col" className="px-5 py-3 font-semibold">Division</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold">External link</th>
                <th scope="col" className="px-5 py-3 font-semibold">Website</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-5 py-4">
                    <Link href={`/admin/products/${p.id}`} className="font-semibold text-primary hover:underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-muted">{p.division?.name}</td>
                  <td className="px-5 py-4">
                    <Pill tone={p.status === "Active" ? "neutral" : "accent"}>{p.status}</Pill>
                  </td>
                  <td className="px-5 py-4 text-muted">{p.external_url ? new URL(p.external_url).hostname : "—"}</td>
                  <td className="px-5 py-4">{p.is_published ? <Pill tone="primary">Published</Pill> : <Pill>Draft</Pill>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState>No products yet.</EmptyState>
      )}
    </>
  );
}
