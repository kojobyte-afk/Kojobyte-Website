import Link from "next/link";
import { signOut } from "@/app/admin/actions/auth";
import { requireAdminPage } from "@/lib/auth/admin";
import { canAccess, ROLE_LABELS } from "@/lib/auth/roles";
import { SidebarNav, type AdminNavItem } from "./sidebar-nav";

export async function AdminShell({ children }: { children: React.ReactNode }) {
  const { admin } = await requireAdminPage("dashboard");
  const items: AdminNavItem[] = [{ href: "/admin/dashboard", label: "Dashboard" }];
  if (canAccess(admin.role, "content")) {
    items.push(
      { href: "/admin/businesses", label: "Businesses" },
      { href: "/admin/products", label: "Products" },
      { href: "/admin/homepage-media", label: "Homepage media" },
      { href: "/admin/media", label: "Media library" },
    );
  }
  if (canAccess(admin.role, "enquiries")) items.push({ href: "/admin/enquiries", label: "Enquiries" });
  if (canAccess(admin.role, "content")) items.push({ href: "/admin/settings", label: "Settings" });
  if (canAccess(admin.role, "users")) {
    items.push({ href: "/admin/users", label: "Users" }, { href: "/admin/audit", label: "Audit log" });
  }
  items.push({ href: "/admin/account", label: "My account" });

  return (
    <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
      <aside className="on-dark flex flex-col gap-6 bg-navy px-4 py-5 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:py-8">
        <div className="flex items-center justify-between gap-4 px-2 lg:block">
          <Link href="/admin/dashboard" className="inline-flex flex-col leading-none">
            <span className="font-heading text-lg font-extrabold tracking-[0.06em]">KOJOBYTE</span>
            <span className="mt-1 text-[9px] font-semibold tracking-[0.38em] text-on-dark-muted">ADMIN</span>
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="text-xs text-on-dark-muted hover:text-white lg:mt-4 lg:block">
            View website ↗
          </a>
        </div>
        <div className="lg:flex-1">
          <SidebarNav items={items} />
        </div>
        <div className="hidden border-t border-white/15 px-2 pt-5 lg:block">
          <p className="truncate text-sm font-semibold">{admin.fullName || admin.email}</p>
          <p className="text-xs text-on-dark-muted">{ROLE_LABELS[admin.role]}</p>
          <form action={signOut} className="mt-3">
            <button type="submit" className="text-xs font-semibold text-white underline-offset-4 hover:underline">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        {children}
        <form action={signOut} className="mt-12 border-t border-border pt-6 lg:hidden">
          <p className="text-sm text-muted">
            Signed in as {admin.fullName || admin.email} ({ROLE_LABELS[admin.role]})
          </p>
          <button type="submit" className="mt-2 text-sm font-semibold text-primary hover:underline">
            Sign out
          </button>
        </form>
      </main>
    </div>
  );
}
