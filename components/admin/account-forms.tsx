"use client";

import { changeEmail, changePassword } from "@/app/admin/actions/account";
import { ActionForm, TextField } from "./form";

/** Clear password fields after a successful change, so they are not left in the page. */
const resetForm = (_: unknown, form: HTMLFormElement) => form.reset();

export function ChangePasswordForm({ email }: { email: string }) {
  return (
    <ActionForm action={changePassword} submitLabel="Change password" pendingLabel="Changing…" onSuccess={resetForm}>
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <TextField name="current" label="Current password" type="password" autoComplete="current-password" required />
      <TextField
        name="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 12 characters."
        minLength={12}
        required
      />
      <TextField name="confirm" label="Confirm new password" type="password" autoComplete="new-password" required />
    </ActionForm>
  );
}

export function ChangeEmailForm() {
  return (
    <ActionForm action={changeEmail} submitLabel="Send confirmation link" pendingLabel="Sending…" onSuccess={resetForm}>
      <TextField name="new_email" label="New email address" type="email" autoComplete="email" required />
      <TextField
        name="email_password"
        label="Current password"
        type="password"
        autoComplete="current-password"
        hint="To confirm it's you."
        required
      />
    </ActionForm>
  );
}
