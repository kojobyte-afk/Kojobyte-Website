import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { deleteDivision, saveDivision } from "@/app/admin/actions/content";
import { DivisionForm } from "@/components/admin/division-form";
import { DeleteForm } from "@/components/admin/delete-form";
import { AdminPageHeader, Panel, Pill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Edit division" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function EditDivisionPage({ params, searchParams }: PageProps<"/admin/businesses/[id]">) {
  const { supabase } = await requireAdminPage("content");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data: division }, media] = await Promise.all([
    supabase.from("business_divisions").select("*").eq("id", id).maybeSingle(),
    getMediaOptions(supabase),
  ]);
  if (!division) notFound();

  return (
    <>
      <AdminPageHeader
        title={division.name}
        back={{ href: "/admin/businesses", label: "Businesses" }}
        description={
          <>
            {division.is_published ? <Pill tone="primary">Published</Pill> : <Pill>Draft</Pill>}{" "}
            {division.is_published ? (
              <a href={`/businesses/${division.slug}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-primary hover:underline">
                View on website ↗
              </a>
            ) : null}
          </>
        }
      />
      {created ? (
        <p role="status" className="mb-6 max-w-3xl rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          Division created.
        </p>
      ) : null}
      <Panel className="max-w-3xl">
        <DivisionForm action={saveDivision.bind(null, id)} media={media} values={division} />
      </Panel>
      <Panel title="Delete division" className="mt-8 max-w-3xl">
        <p className="mb-4 text-sm text-muted">Only possible when the division has no products. This cannot be undone.</p>
        <DeleteForm
          action={deleteDivision.bind(null, id)}
          label="Delete division"
          confirm={`Delete the division “${division.name}”? This cannot be undone.`}
        />
      </Panel>
    </>
  );
}
