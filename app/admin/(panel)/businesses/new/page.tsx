import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { saveDivision } from "@/app/admin/actions/content";
import { DivisionForm } from "@/components/admin/division-form";
import { AdminPageHeader, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New division" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function NewDivisionPage() {
  const { supabase } = await requireAdminPage("content");
  const media = await getMediaOptions(supabase);
  return (
    <>
      <AdminPageHeader title="New division" back={{ href: "/admin/businesses", label: "Businesses" }} />
      <Panel className="max-w-3xl">
        <DivisionForm action={saveDivision.bind(null, null)} media={media} isNew />
      </Panel>
    </>
  );
}
