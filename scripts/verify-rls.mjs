// Phase 6 acceptance check: what can an anonymous visitor read and write?
// Usage: node --env-file=.env.local scripts/verify-rls.mjs
// Creates (and removes) one unpublished test row using the service-role key.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const opts = { auth: { persistSession: false } };
const anon = createClient(url, anonKey, opts);
const service = createClient(url, serviceKey, opts);

let failed = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};
const blocked = (res) => Boolean(res.error) || (Array.isArray(res.data) && res.data.length === 0) || res.count === 0;

// --- Published content is readable ---
const divisions = await anon.from("business_divisions").select("slug");
check("anon reads published divisions", !divisions.error && divisions.data.length === 3, `${divisions.data?.length} rows`);
const products = await anon.from("products").select("slug, status");
check("anon reads published products", !products.error && products.data.length === 6, `${products.data?.length} rows`);
check(
  "Nexus is Under Development",
  products.data?.find((p) => p.slug === "kojobyte-nexus")?.status === "Under Development",
);
const publicSettings = await anon.from("site_settings").select("key");
check("anon reads public settings", !publicSettings.error && publicSettings.data.length > 0);

// --- Unpublished content is hidden ---
const { data: edu } = await service.from("business_divisions").select("id").eq("slug", "education").single();
const hidden = await service
  .from("products")
  .insert({ division_id: edu.id, name: "RLS test", slug: "rls-test-unpublished", short_description: "x", is_published: false })
  .select("id")
  .single();
const { error: privErr } = await service.from("site_settings").insert({ key: "rls_test_private", value: true, is_public: false });
try {
  check("anon cannot read unpublished product", blocked(await anon.from("products").select("id").eq("slug", "rls-test-unpublished")));
  check("anon cannot read private settings", !privErr && blocked(await anon.from("site_settings").select("key").eq("key", "rls_test_private")));
  check("anon cannot read enquiries", blocked(await anon.from("enquiries").select("id")));
  check("anon cannot read profiles", blocked(await anon.from("profiles").select("id")));
  check("anon cannot read audit log", blocked(await anon.from("audit_log").select("id")));
  check("anon cannot read unused media", blocked(await anon.from("media").select("id")));

  // --- Writes are refused ---
  const w = (res) => Boolean(res.error) || (Array.isArray(res.data) && res.data.length === 0);
  check("anon cannot insert products", w(await anon.from("products").insert({ division_id: edu.id, name: "x", slug: "rls-x", short_description: "x" }).select()));
  check("anon cannot update products", w(await anon.from("products").update({ name: "hacked" }).eq("slug", "kojobyte-books").select()));
  check("anon cannot delete divisions", w(await anon.from("business_divisions").delete().eq("slug", "education").select()));
  check("anon cannot change settings", w(await anon.from("site_settings").update({ value: true }).eq("key", "show_news").select()));
  check("anon cannot insert media", w(await anon.from("media").insert({ file_name: "x", kind: "image", external_url: "https://x.test/a.png", alt_text: "x" }).select()));
  check("anon cannot write homepage media", w(await anon.from("homepage_media").update({ media_id: null }).eq("slot", "hero_video").select()));
  check("anon cannot insert directly into enquiries", w(await anon.from("enquiries").insert({ full_name: "Direct", email: "a@b.test", category: "Other", subject: "Direct", message: "Direct insert attempt" }).select()));
  const upload = await anon.storage.from("public-media").upload(`rls-test-${Date.now()}.png`, new Blob(["x"], { type: "image/png" }));
  check("anon cannot upload to public-media", Boolean(upload.error));
  const books = await anon.from("products").select("name").eq("slug", "kojobyte-books").single();
  check("published product unchanged", books.data?.name === "KOJOBYTE Books");
} finally {
  if (hidden.data) await service.from("products").delete().eq("id", hidden.data.id);
  await service.from("site_settings").delete().eq("key", "rls_test_private");
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
