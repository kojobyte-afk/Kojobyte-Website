// One-time setup: create the first Super Admin (ROADMAP.md section 12).
// Further admins are invited from /admin/users.
//
// Usage:
//   node --env-file=.env.local scripts/create-super-admin.mjs --email you@kojobyte.com --name "Your Name"
// You are asked for the password (min. 12 characters). For automation you can
// instead set SUPER_ADMIN_PASSWORD in the environment for that one command.
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createClient } from "@supabase/supabase-js";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, all) => (cur.startsWith("--") ? [...acc, [cur.slice(2), all[i + 1]]] : acc), []),
);
const email = (args.email ?? "").trim().toLowerCase();
const fullName = (args.name ?? "").trim() || null;
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: node --env-file=.env.local scripts/create-super-admin.mjs --email you@example.com --name "Your Name"');
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (server-side key) first.");
  process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

const { count, error: countError } = await supabase
  .from("profiles")
  .select("id", { count: "exact", head: true })
  .eq("role", "super_admin");
if (countError) {
  console.error("Could not read profiles:", countError.message);
  process.exit(1);
}
if ((count ?? 0) > 0) {
  console.error("A Super Admin already exists. Invite further admins from /admin/users instead.");
  process.exit(1);
}

let password = process.env.SUPER_ADMIN_PASSWORD;
if (!password) {
  const rl = createInterface({ input: stdin, output: stdout });
  password = await rl.question("Password (min. 12 characters): ");
  rl.close();
}
if (!password || password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: fullName },
});
if (error) {
  console.error("Could not create the user:", error.message);
  process.exit(1);
}

const { error: profileError } = await supabase
  .from("profiles")
  .insert({ id: data.user.id, email, full_name: fullName, role: "super_admin", is_active: true });
if (profileError) {
  await supabase.auth.admin.deleteUser(data.user.id);
  console.error("Could not create the profile:", profileError.message);
  process.exit(1);
}

console.log(`Super Admin created for ${email}. Sign in at /admin/login.`);
