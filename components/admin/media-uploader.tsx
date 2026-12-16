"use client";

import { useRef, useState, useTransition } from "react";
import { createClient } from "@supabase/supabase-js";
import { createUploadUrl, registerUpload } from "@/app/admin/actions/media";
import { buttonClasses } from "@/components/ui/button";
import { inputClass } from "./form";

const ACCEPT = "image/jpeg,image/png,image/webp,video/mp4";

/**
 * Uploads go straight from the browser to Supabase Storage with a one-time
 * signed URL; the server then checks the stored file's real type and size.
 */
export function MediaUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const isImage = file?.type.startsWith("image/") ?? true;

  return (
    <form
      ref={formRef}
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const altText = String(data.get("alt_text") ?? "").trim();
        const title = String(data.get("title") ?? "").trim();
        if (!file) return setMessage({ ok: false, text: "Choose a file to upload." });
        if (isImage && !altText) return setMessage({ ok: false, text: "Alt text is required for images." });
        if (!isImage && !title) return setMessage({ ok: false, text: "Add a title for the video." });
        setMessage(null);
        startTransition(async () => {
          const ticket = await createUploadUrl({ fileName: file.name, mimeType: file.type, size: file.size });
          if (!ticket.ok) return setMessage({ ok: false, text: ticket.message });
          const storage = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
            auth: { persistSession: false },
          }).storage.from("public-media");
          const { error } = await storage.uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
          if (error) return setMessage({ ok: false, text: "The upload failed. Check your connection and try again." });
          const result = await registerUpload({ path: ticket.path, fileName: file.name, altText, title });
          setMessage({ ok: result.ok, text: result.message ?? "" });
          if (result.ok) {
            formRef.current?.reset();
            setFile(null);
          }
        });
      }}
    >
      <div>
        <label htmlFor="upload-file" className="text-sm font-semibold text-text">
          File
        </label>
        <input
          id="upload-file"
          type="file"
          accept={ACCEPT}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1.5 block w-full text-sm text-muted file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
        <p className="mt-1 text-xs text-muted">JPG, PNG or WebP up to 5 MB, or MP4 up to 50 MB. Use only KOJOBYTE&apos;s own or properly licensed media.</p>
      </div>
      {isImage ? (
        <div>
          <label htmlFor="upload-alt" className="text-sm font-semibold text-text">
            Alt text (required)
          </label>
          <input id="upload-alt" name="alt_text" maxLength={300} className={inputClass} placeholder="Describe what the image shows" />
        </div>
      ) : (
        <div>
          <label htmlFor="upload-title" className="text-sm font-semibold text-text">
            Video title (required)
          </label>
          <input id="upload-title" name="title" maxLength={200} className={inputClass} placeholder="e.g. KOJOBYTE showreel" />
          <p className="mt-1 text-xs text-muted">Used for the play button: “Play &lt;title&gt; video”. Add a cover image after uploading.</p>
        </div>
      )}
      {message ? (
        <p
          role={message.ok ? "status" : "alert"}
          className={
            message.ok
              ? "rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
              : "rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium text-accent"
          }
        >
          {message.text}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={buttonClasses("primary")}>
        {pending ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}
