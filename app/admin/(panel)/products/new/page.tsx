import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { saveProduct } from "@/app/admin/actions/content";
import { ProductForm } from "@/components/admin/product-form";
import { AdminPageHeader, EmptyState, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New product" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function NewProductPage() {
  const { supabase } = await requireAdminPage("content");
  const [{ data: divisions }, media] = await Promise.all([
    supabase.from("business_divisions").select("id, name").order("display_order"),
    getMediaOptions(supabase),
  ]);
  return (
    <>
      <AdminPageHeader title="New product" back={{ href: "/admin/products", label: "Products" }} />
      {divisions?.length ? (
        <Panel className="max-w-3xl">
          <ProductForm action={saveProduct.bind(null, null)} media={media} divisions={divisions} isNew />
        </Panel>
      ) : (
        <EmptyState>Create a division first.</EmptyState>
      )}
    </>
  );
}
