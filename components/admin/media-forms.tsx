"use client";

import type { ActionResult } from "@/lib/admin/result";
import type { MediaOption } from "@/lib/admin/media";
import { ActionForm, TextField } from "./form";
import { MediaPicker } from "./media-picker";

export function VideoLinkForm({ action, media }: { action: (fd: FormData) => Promise<ActionResult>; media: MediaOption[] }) {
  return (
    <ActionForm action={action} submitLabel="Add video link" pendingLabel="Adding…" onSuccess={(_, form) => form.reset()}>
      <TextField name="url" label="YouTube or Vimeo link" type="url" placeholder="https://www.youtube.com/watch?v=…" />
      <TextField name="title" label="Title" hint="Labels the play button: “Play <title> video”." />
      <MediaPicker name="cover_image_id" label="Cover image (optional)" kind="image" options={media} hint="YouTube thumbnails are used when empty." />
    </ActionForm>
  );
}

export function EditMediaForm({
  action,
  kind,
  altText,
  title,
  coverId,
  media,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  kind: "image" | "video";
  altText: string | null;
  title: string | null;
  coverId: string | null;
  media: MediaOption[];
}) {
  return (
    <ActionForm action={action} submitLabel="Save" submitVariant="outline">
      {kind === "image" ? (
        <TextField name="alt_text" label="Alt text" defaultValue={altText ?? ""} maxLength={300} />
      ) : (
        <>
          <TextField name="title" label="Title" defaultValue={title ?? ""} maxLength={200} />
          <MediaPicker name="cover_image_id" label="Cover image" kind="image" options={media} defaultValue={coverId} />
        </>
      )}
    </ActionForm>
  );
}
