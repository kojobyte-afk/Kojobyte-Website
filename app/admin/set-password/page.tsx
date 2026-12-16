import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-card";
import { SetPasswordForm } from "@/components/admin/auth-forms";
import { getCurrentAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Set password" };

async function Gate() {
  if (!(await getCurrentAdmin())) redirect("/admin/login?error=link");
  return <SetPasswordForm />;
}

export default function SetPasswordPage() {
  return (
    <AuthCard title="Choose your password" description="You'll use it with your email to sign in.">
      <Suspense fallback={<p className="text-sm text-muted">Checking your link…</p>}>
        <Gate />
      </Suspense>
    </AuthCard>
  );
}
