import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/auth-card";
import { LoginForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthCard title="Sign in" description="Admin access for authorised KOJOBYTE staff.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
