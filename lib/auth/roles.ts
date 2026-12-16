export type AdminRole = "super_admin" | "content_admin" | "enquiry_admin";

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  content_admin: "Content Admin",
  enquiry_admin: "Enquiry Admin",
};

export const ADMIN_ROLES = Object.keys(ROLE_LABELS) as AdminRole[];

/** Who may use each admin area (ROADMAP.md section 9). */
export const AREA_ROLES = {
  dashboard: ["super_admin", "content_admin", "enquiry_admin"],
  content: ["super_admin", "content_admin"],
  enquiries: ["super_admin", "enquiry_admin"],
  users: ["super_admin"],
} as const satisfies Record<string, readonly AdminRole[]>;

export type AdminArea = keyof typeof AREA_ROLES;

export function canAccess(role: AdminRole, area: AdminArea): boolean {
  return (AREA_ROLES[area] as readonly AdminRole[]).includes(role);
}
