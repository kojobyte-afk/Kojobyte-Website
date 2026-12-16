"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { requestPasswordReset, setPassword, signIn } from "@/app/admin/actions/auth";
import { ActionForm, TextField } from "./form";

export function LoginForm() {
  const params = useSearchParams();
  const error = params.get("error");
  return (
    <>
      {error ? (
        <p role="alert" className="mb-5 rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm font-medium text-accent">
          That link is invalid or has expired. Ask for a new one.
        </p>
      ) : null}
      <ActionForm action={signIn} submitLabel="Sign in" pendingLabel="Signing in…">
        <input type="hidden" name="next" value={params.get("next") ?? ""} />
        <TextField name="email" label="Email" type="email" autoComplete="username" required />
        <TextField name="password" label="Password" type="password" autoComplete="current-password" required />
      </ActionForm>
      <p className="mt-6 text-sm">
        <Link href="/admin/forgot-password" className="font-medium text-primary hover:underline">
          Forgot your password?
        </Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm() {
  return (
    <>
      <ActionForm action={requestPasswordReset} submitLabel="Send reset link" pendingLabel="Sending…">
        <TextField name="email" label="Email" type="email" autoComplete="username" required />
      </ActionForm>
      <p className="mt-6 text-sm">
        <Link href="/admin/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  );
}

export function SetPasswordForm() {
  return (
    <ActionForm action={setPassword} submitLabel="Save password">
      <TextField name="password" label="New password" type="password" autoComplete="new-password" hint="At least 12 characters." required />
      <TextField name="confirm" label="Confirm password" type="password" autoComplete="new-password" required />
    </ActionForm>
  );
}
