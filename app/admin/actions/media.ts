"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { CONTENT_TAG } from "@/lib/content/queries";
import { requireAdminAction } from "@/lib/auth/admin";
import { logAudit } from "@/lib/admin/audit";
import { dbFail, fail, fd, handleActionError, ok, zodFail, type ActionResult } from "@/lib/admin/result";
import { PUBLIC_MEDIA_BUCKET } from "@/lib/supabase/env";
import { parseVideoUrl } from "@/lib/utils/video";
import { HOMEPAGE_SLOTS } from "@/types";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, mediaUsage } from "@/lib/admin/media";

const TYPES: Record<string, { kind: "image" | "video"; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/webp": { kind: "image", ext: "webp" },
  "video/mp4": { kind: "video", ext: "mp4" },
};

function checkFile(mimeType: string, size: number): string | null {
  const t = TYPES[mimeType];
  if (!t) return "Use a JPG, PNG or WebP image, or an MP4 video.";
  if (t.kind === "image" && size > MAX_IMAGE_BYTES) return "Images must be 5 MB or smaller.";
  if (t.kind === "video" && size > MAX_VIDEO_BYTES) return "Videos must be 50 MB or smaller. For longer videos, use a YouTube or Vimeo link.";
  if (size <= 0) return "The file is empty.";
  return null;
}

/** Step 1 of an upload: check type/size and issue a one-time signed upload URL. */
export async function createUploadUrl(input: {
  fileName: string;
  mimeType: string;
  size: number;
}): Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }> {
  try {
    const { supabase } = await requireAdminAction("content");
    const problem = checkFile(input.mimeType, input.size);
    if (problem) return { ok: false, message: problem };
    const month = new Date().toISOString().slice(0, 7);
    const path = `uploads/${month}/${randomUUID()}.${TYPES[input.mimeType].ext}`;
    const { data, error } = await supabase.storage.from(PUBLIC_MEDIA_BUCKET).createSignedUploadUrl(path);
    if (error || !data) return { ok: false, message: "Could not start the upload. Please try again." };
    return { ok: true, path: data.path, token: data.token };
  } catch (e) {
    const r = handleActionError(e);
    return { ok: false, message: r.message ?? "Upload failed." };
  }
}

const registerSchema = z.object({
  path: z.string().regex(/^uploads\/\d{4}-\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|mp4)$/, "Invalid upload."),
  fileName: z.string().trim().min(1).max(200),
  altText: z.string().trim().max(300),
  title: z.string().trim().max(200),
});

/** Step 2: verify the stored file's real size and type, then add it to the library. */
export async function registerUpload(input: z.input<typeof registerSchema>): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return zodFail(parsed.error);
    const { path, fileName, altText, title } = parsed.data;
    const bucket = supabase.storage.from(PUBLIC_MEDIA_BUCKET);

    const { data: info, error: infoError } = await bucket.info(path);
    if (infoError || !info) return fail("The upload could not be found. Please try again.");
    const mimeType = info.contentType ?? "";
    const size = info.size ?? 0;
    const problem = checkFile(mimeType, size);
    const kind = TYPES[mimeType]?.kind;
    const missing =
      kind === "image" && !altText ? "Alt text is required for images." : kind === "video" && !title ? "Add a title for the video." : null;
    if (problem || missing || !kind) {
      await bucket.remove([path]);
      return fail(problem ?? missing ?? "Unsupported file.", missing ? { [kind === "image" ? "alt_text" : "title"]: missing } : undefined);
    }

    const { data, error } = await supabase
      .from("media")
      .insert({
        file_name: fileName,
        storage_path: path,
        kind,
        mime_type: mimeType,
        size_bytes: size,
        alt_text: kind === "image" ? altText : null,
        title: kind === "video" ? title : null,
        uploaded_by: admin.id,
      })
      .select("id")
      .single();
    if (error) {
      await bucket.remove([path]);
      return dbFail(error, "media item");
    }
    await logAudit(supabase, admin.id, "create", "media", data.id, { name: fileName });
    refresh();
    return ok("Uploaded to the media library.");
  } catch (e) {
    return handleActionError(e);
  }
}

/** Add a YouTube or Vimeo video by link (preferred for longer videos). */
export async function addVideoLink(formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const url = fd.str(formData, "url");
    const title = fd.str(formData, "title");
    const coverId = fd.opt(formData, "cover_image_id");
    const source = parseVideoUrl(url);
    const errors: Record<string, string> = {};
    if (!url.startsWith("https://") || !source || source.type === "file") errors.url = "Paste a YouTube or Vimeo link (https://…).";
    if (!title) errors.title = "Add a title; it labels the play button.";
    if (coverId && !z.uuid().safeParse(coverId).success) errors.cover_image_id = "Choose a valid image.";
    if (Object.keys(errors).length) return fail("Please check the highlighted fields.", errors);

    const { data, error } = await supabase
      .from("media")
      .insert({ file_name: title, external_url: url, kind: "video", title, cover_image_id: coverId, uploaded_by: admin.id })
      .select("id")
      .single();
    if (error) return dbFail(error, "media item");
    await logAudit(supabase, admin.id, "create", "media", data.id, { name: title });
    refresh();
    return ok("Video link added to the media library.");
  } catch (e) {
    return handleActionError(e);
  }
}

export async function updateMedia(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const { data: item } = await supabase.from("media").select("kind, file_name").eq("id", id).maybeSingle();
    if (!item) return fail("This item no longer exists.");
    const patch =
      item.kind === "image"
        ? { alt_text: fd.str(formData, "alt_text") }
        : { title: fd.str(formData, "title"), cover_image_id: fd.opt(formData, "cover_image_id") };
    if (item.kind === "image" && !patch.alt_text) return fail("Alt text is required.", { alt_text: "Required." });
    if (item.kind === "video" && !("title" in patch && patch.title)) return fail("A title is required.", { title: "Required." });
    if ("cover_image_id" in patch && patch.cover_image_id === id) return fail("A video cannot be its own cover.");
    const { error } = await supabase.from("media").update(patch).eq("id", id);
    if (error) return dbFail(error, "media item");
    await logAudit(supabase, admin.id, "update", "media", id, { name: item.file_name });
    updateTag(CONTENT_TAG);
    return ok("Saved.");
  } catch (e) {
    return handleActionError(e);
  }
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const { data: item } = await supabase.from("media").select("file_name, storage_path").eq("id", id).maybeSingle();
    if (!item) return fail("This item no longer exists.");
    const usage = await mediaUsage(supabase, id);
    if (usage.length) return fail(`Still in use (${usage.join("; ")}). Remove it from there first.`);
    const { error } = await supabase.from("media").delete().eq("id", id);
    if (error) return dbFail(error, "media item");
    if (item.storage_path) await supabase.storage.from(PUBLIC_MEDIA_BUCKET).remove([item.storage_path]);
    await logAudit(supabase, admin.id, "delete", "media", id, { name: item.file_name });
    refresh();
    return ok("Deleted.");
  } catch (e) {
    return handleActionError(e);
  }
}

// ---------------------------------------------------------------------------
// Homepage media slots
// ---------------------------------------------------------------------------

const VIDEO_SLOTS = new Set(["hero_video", "demo_video", "gallery_video"]);

export async function saveHomepageMedia(formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const wanted = HOMEPAGE_SLOTS.map((slot) => ({ slot, media_id: fd.opt(formData, slot) }));
    const ids = wanted.map((w) => w.media_id).filter((v): v is string => Boolean(v));
    if (ids.some((v) => !z.uuid().safeParse(v).success)) return fail("Choose items from the media library.");

    const { data: items } = ids.length ? await supabase.from("media").select("id, kind").in("id", ids) : { data: [] };
    const kinds = new Map((items ?? []).map((m) => [m.id, m.kind]));
    const errors: Record<string, string> = {};
    for (const w of wanted) {
      if (!w.media_id) continue;
      const expected = VIDEO_SLOTS.has(w.slot) ? "video" : "image";
      if (kinds.get(w.media_id) !== expected) errors[w.slot] = `Choose a${expected === "image" ? "n image" : " video"}.`;
    }
    if (Object.keys(errors).length) return fail("Some slots have the wrong type of media.", errors);

    const { data: current } = await supabase.from("homepage_media").select("slot, media_id");
    const before = new Map((current ?? []).map((c) => [c.slot, c.media_id]));
    const changed = wanted.filter((w) => (before.get(w.slot) ?? null) !== w.media_id);
    for (const w of changed) {
      const { error } = await supabase
        .from("homepage_media")
        .upsert({ slot: w.slot, media_id: w.media_id, updated_by: admin.id }, { onConflict: "slot" });
      if (error) return dbFail(error, "homepage slot");
    }
    if (changed.length) {
      await logAudit(supabase, admin.id, "update", "homepage_media", null, { slots: changed.map((c) => c.slot) });
      updateTag(CONTENT_TAG);
    }
    return ok(changed.length ? `Saved ${changed.length} slot${changed.length === 1 ? "" : "s"}. The homepage is updated.` : "No changes to save.");
  } catch (e) {
    return handleActionError(e);
  }
}
