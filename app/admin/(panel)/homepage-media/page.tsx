import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/admin";
import { getMediaOptions } from "@/lib/admin/media";
import { saveHomepageMedia } from "@/app/admin/actions/media";
import { HomepageMediaForm, type SlotDef } from "@/components/admin/homepage-media-form";
import { AdminPageHeader, Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Homepage media" };

// Per-admin, request-time data: navigation may block (see layout.tsx).
export const instant = false;

// ROADMAP.md section 6.
const SLOTS: SlotDef[] = [
  { slot: "hero_video", label: "Showreel", section: "Hero", kind: "video", ratio: "16:9" },
  { slot: "hero_photo_1", label: "Photo 1 (classroom)", section: "Hero", kind: "image", ratio: "4:3" },
  { slot: "hero_photo_2", label: "Photo 2 (Ride bus)", section: "Hero", kind: "image", ratio: "4:3" },
  { slot: "hero_photo_3", label: "Photo 3 (team)", section: "Hero", kind: "image", ratio: "4:3" },
  { slot: "intro_photo", label: "Office / team photo", section: "Introduction", kind: "image", ratio: "3:2" },
  { slot: "demo_video", label: "Product demo", section: "Innovation", kind: "video", ratio: "21:9" },
  { slot: "gallery_feature", label: "Large photo", section: "Gallery (KOJOBYTE in action)", kind: "image", ratio: "1:1, 2×2" },
  { slot: "gallery_1", label: "Photo 1", section: "Gallery (KOJOBYTE in action)", kind: "image", ratio: "1:1" },
  { slot: "gallery_2", label: "Photo 2", section: "Gallery (KOJOBYTE in action)", kind: "image", ratio: "1:1" },
  { slot: "gallery_3", label: "Photo 3", section: "Gallery (KOJOBYTE in action)", kind: "image", ratio: "1:1" },
  { slot: "gallery_video", label: "Short video", section: "Gallery (KOJOBYTE in action)", kind: "video", ratio: "1:1" },
];

export default async function HomepageMediaPage() {
  const { supabase } = await requireAdminPage("content");
  const [{ data }, media] = await Promise.all([supabase.from("homepage_media").select("slot, media_id"), getMediaOptions(supabase)]);
  const values = Object.fromEntries((data ?? []).map((r) => [r.slot, r.media_id]));
  return (
    <>
      <AdminPageHeader
        title="Homepage media"
        description={
          <>
            Choose a picture or video for each place on the homepage; the preview updates before you save. Empty slots are hidden on the
            website. Add files in the{" "}
            <Link href="/admin/media" className="font-medium text-primary hover:underline">
              media library
            </Link>
            .
          </>
        }
      />
      <Panel className="max-w-5xl">
        <HomepageMediaForm action={saveHomepageMedia} slots={SLOTS} values={values} media={media} />
      </Panel>
    </>
  );
}
