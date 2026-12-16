/* eslint-disable @next/next/no-img-element -- admin previews of arbitrary library items */
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { addVideoLink, deleteMedia, updateMedia } from "@/app/admin/actions/media";
import { MediaUploader } from "@/components/admin/media-uploader";
import { EditMediaForm, VideoLinkForm } from "@/components/admin/media-forms";
import { DeleteForm } from "@/components/admin/delete-form";
import { AdminPageHeader, EmptyState, Panel, Pill } from "@/components/admin/ui";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Media library" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

type Row = {
  id: string;
  kind: "image" | "video";
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
  alt_text: string | null;
  title: string | null;
  external_url: string | null;
  cover_image_id: string | null;
};

function formatBytes(n: number | null) {
  if (!n) return null;
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export default async function MediaLibraryPage({ searchParams }: PageProps<"/admin/media">) {
  const { supabase } = await requireAdminPage("content");
  const kindParam = (await searchParams).kind;
  const filter = kindParam === "image" || kindParam === "video" ? kindParam : null;

  const [itemsRes, options, slots, divisions, products, gallery, settings] = await Promise.all([
    supabase.from("media").select("id, kind, file_name, mime_type, size_bytes, alt_text, title, external_url, cover_image_id").order("created_at", { ascending: false }),
    getMediaOptions(supabase),
    supabase.from("homepage_media").select("media_id").not("media_id", "is", null),
    supabase.from("business_divisions").select("image_id"),
    supabase.from("products").select("logo_id, screenshot_id, video_id"),
    supabase.from("product_gallery").select("media_id"),
    supabase.from("site_settings").select("value").in("key", ["logo", "favicon"]),
  ]);
  const items = (itemsRes.data ?? []) as Row[];
  const used = new Set<string>(
    [
      ...(slots.data ?? []).map((s) => s.media_id),
      ...(divisions.data ?? []).map((d) => d.image_id),
      ...(products.data ?? []).flatMap((p) => [p.logo_id, p.screenshot_id, p.video_id]),
      ...(gallery.data ?? []).map((g) => g.media_id),
      ...items.map((m) => m.cover_image_id),
      ...(settings.data ?? []).map((s) => (s.value as { media_id?: string } | null)?.media_id),
    ].filter((v): v is string => Boolean(v)),
  );
  const previews = new Map(options.map((o) => [o.id, o]));
  const shown = filter ? items.filter((m) => m.kind === filter) : items;

  return (
    <>
      <AdminPageHeader
        title="Media library"
        description="Every picture and video on the website comes from here. Items in use cannot be deleted."
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Upload a file">
          <MediaUploader />
        </Panel>
        <Panel title="Add a YouTube or Vimeo video">
          <VideoLinkForm action={addVideoLink} media={options} />
        </Panel>
      </div>

      <div className="mt-10 mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-text">Show:</span>
        {[
          { label: "All", href: "/admin/media", active: !filter },
          { label: "Images", href: "/admin/media?kind=image", active: filter === "image" },
          { label: "Videos", href: "/admin/media?kind=video", active: filter === "video" },
        ].map((f) => (
          <Link
            key={f.label}
            href={f.href}
            className={cn("rounded-full border px-3 py-1", f.active ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted hover:text-primary")}
          >
            {f.label}
          </Link>
        ))}
        <span className="ml-auto text-muted">{shown.length} item{shown.length === 1 ? "" : "s"}</span>
      </div>

      {shown.length ? (
        <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((m) => {
            const preview = previews.get(m.id);
            const inUse = used.has(m.id);
            return (
              <li key={m.id} className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="relative aspect-video bg-navy">
                  {preview?.previewUrl ? <img src={preview.previewUrl} alt={m.alt_text ?? ""} className="h-full w-full object-cover" /> : null}
                  {m.kind === "video" ? (
                    <span className="absolute top-3 left-3 rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-navy">VIDEO</span>
                  ) : null}
                </div>
                <div className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text" title={m.file_name}>
                        {m.file_name}
                      </p>
                      <p className="text-xs text-muted">
                        {[m.external_url ? "External link" : m.mime_type, formatBytes(m.size_bytes)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {inUse ? <Pill tone="primary">In use</Pill> : <Pill>Unused</Pill>}
                  </div>
                  <EditMediaForm
                    action={updateMedia.bind(null, m.id)}
                    kind={m.kind}
                    altText={m.alt_text}
                    title={m.title}
                    coverId={m.cover_image_id}
                    media={options.filter((o) => o.id !== m.id)}
                  />
                  {!inUse ? (
                    <DeleteForm action={deleteMedia.bind(null, m.id)} label="Delete" confirm={`Delete “${m.file_name}”? This cannot be undone.`} />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState>No media yet. Upload a file or add a video link above.</EmptyState>
      )}
    </>
  );
}
