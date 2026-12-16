import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { deleteProduct, saveProduct } from "@/app/admin/actions/content";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteForm } from "@/components/admin/delete-form";
import { AdminPageHeader, Panel, Pill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit product" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { supabase } = await requireAdminPage("content");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [{ data: product }, { data: divisions }, media] = await Promise.all([
    supabase
      .from("products")
      .select("*, features:product_features(title, description, is_planned, display_order), gallery:product_gallery(media_id, display_order)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("business_divisions").select("id, name").order("display_order"),
    getMediaOptions(supabase),
  ]);
  if (!product) notFound();

  const byOrder = (a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order;
  const values = {
    ...product,
    features: [...(product.features ?? [])].sort(byOrder).map(({ title, description, is_planned }) => ({ title, description, is_planned })),
    gallery: [...(product.gallery ?? [])].sort(byOrder).map((g: { media_id: string }) => g.media_id),
  };

  return (
    <>
      <AdminPageHeader
        title={product.name}
        back={{ href: "/admin/products", label: "Products" }}
        description={
          <>
            {product.is_published ? <Pill tone="primary">Published</Pill> : <Pill>Draft</Pill>} <Pill tone={product.status === "Active" ? "neutral" : "accent"}>{product.status}</Pill>
            {product.is_published ? (
              <a href={`/products/${product.slug}`} target="_blank" rel="noopener noreferrer" className="ml-3 text-primary hover:underline">
                View on website ↗
              </a>
            ) : null}
          </>
        }
      />
      {created ? (
        <p role="status" className="mb-6 max-w-3xl rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          Product created.
        </p>
      ) : null}
      <Panel className="max-w-3xl">
        <ProductForm action={saveProduct.bind(null, id)} media={media} divisions={divisions ?? []} values={values} />
      </Panel>
      <Panel title="Delete product" className="mt-8 max-w-3xl">
        <p className="mb-4 text-sm text-muted">Removes the product page from the website. This cannot be undone; unpublish it instead to hide it.</p>
        <DeleteForm action={deleteProduct.bind(null, id)} label="Delete product" confirm={`Delete “${product.name}”? This cannot be undone.`} />
      </Panel>
    </>
  );
}
