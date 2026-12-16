export const AUDIT_ACTION_LABELS: Record<string, string> = {
  create: "Created",
  update: "Updated",
  delete: "Deleted",
  publish: "Published",
  unpublish: "Unpublished",
  role_change: "Changed role",
  login: "Signed in",
};

export const TABLE_LABELS: Record<string, string> = {
  business_divisions: "division",
  products: "product",
  media: "media",
  homepage_media: "homepage slot",
  enquiries: "enquiry",
  site_settings: "settings",
  profiles: "user",
  auth: "admin",
};

export function describeAudit(action: string, table: string, details: Record<string, unknown> | null): string {
  const what = TABLE_LABELS[table] ?? table;
  const name = typeof details?.name === "string" ? ` “${details.name}”` : "";
  if (action === "login") return "Signed in";
  return `${AUDIT_ACTION_LABELS[action] ?? action} ${what}${name}`;
}
