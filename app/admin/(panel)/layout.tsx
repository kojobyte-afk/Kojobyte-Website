import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";

// Admin pages read the session on every request; they never share a static shell.
export const instant = false;

function AdminLoading() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center text-sm text-muted" role="status">
      Loading…
    </div>
  );
}

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
