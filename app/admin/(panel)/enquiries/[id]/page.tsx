import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin";
import { setEnquiryStatus } from "@/app/admin/actions/admin";
import { EnquiryStatusForm } from "@/components/admin/misc-forms";
import { AdminPageHeader, Panel, formatDate } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Enquiry" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const { supabase } = await requireAdminPage("enquiries");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: e } = await supabase.from("enquiries").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();

  const replyHref = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(`Re: ${e.subject}`)}`;
  return (
    <>
      <AdminPageHeader title={e.subject} back={{ href: "/admin/enquiries", label: "Enquiries" }} description={`Received ${formatDate(e.created_at)}`} />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Message">
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-text">{e.message}</p>
        </Panel>
        <div className="space-y-6">
          <Panel title="From">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">Name</dt>
                <dd className="text-text">{e.full_name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">Email</dt>
                <dd>
                  <a href={replyHref} className="font-medium text-primary hover:underline">
                    {e.email}
                  </a>
                </dd>
              </div>
              {e.phone ? (
                <div>
                  <dt className="text-xs font-semibold text-muted uppercase">Phone</dt>
                  <dd>
                    <a href={`tel:${e.phone.replace(/\s+/g, "")}`} className="font-medium text-primary hover:underline">
                      {e.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">Category</dt>
                <dd className="text-text">{e.category}</dd>
              </div>
            </dl>
          </Panel>
          <Panel title="Status">
            <EnquiryStatusForm action={setEnquiryStatus.bind(null, id)} status={e.status} />
          </Panel>
        </div>
      </div>
    </>
  );
}
