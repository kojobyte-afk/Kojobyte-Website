"use client";

import type { ActionResult } from "@/lib/admin/result";
import { ActionForm } from "./form";

export function DeleteForm({
  action,
  label,
  confirm,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  label: string;
  confirm: string;
}) {
  return <ActionForm action={action} submitLabel={label} pendingLabel="Deleting…" confirm={confirm} submitVariant="danger" />;
}
