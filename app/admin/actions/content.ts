"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content/queries";
import { requireAdminAction } from "@/lib/auth/admin";
import { logAudit } from "@/lib/admin/audit";
import { dbFail, fail, fd, handleActionError, ok, zodFail, type ActionResult } from "@/lib/admin/result";
import { divisionSchema, productSchema, slugify } from "@/lib/validation/admin";

// ---------------------------------------------------------------------------
// Divisions
// ---------------------------------------------------------------------------

export async function saveDivision(id: string | null, formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const name = fd.str(formData, "name");
    const parsed = divisionSchema.safeParse({
      name,
      slug: fd.str(formData, "slug") || slugify(name),
      number: fd.str(formData, "number"),
      description: fd.str(formData, "description"),
      hero_line: fd.str(formData, "hero_line"),
      introduction: String(formData.get("introduction") ?? ""),
      areas_of_focus: fd.json(formData, "areas_of_focus") ?? [],
      image_id: fd.str(formData, "image_id"),
      display_order: fd.int(formData, "display_order"),
      is_published: fd.bool(formData, "is_published"),
    });
    if (!parsed.success) return zodFail(parsed.error);
    const values = parsed.data;

    if (id) {
      const { data: before } = await supabase.from("business_divisions").select("is_published").eq("id", id).maybeSingle();
      if (!before) return fail("This division no longer exists.");
      const { error } = await supabase.from("business_divisions").update(values).eq("id", id);
      if (error) return dbFail(error, "division");
      await logAudit(supabase, admin.id, "update", "business_divisions", id, { name: values.name });
      if (before.is_published !== values.is_published) {
        await logAudit(supabase, admin.id, values.is_published ? "publish" : "unpublish", "business_divisions", id, { name: values.name });
      }
      updateTag(CONTENT_TAG);
      return ok("Division saved. The website is updated.");
    }

    const { data, error } = await supabase.from("business_divisions").insert(values).select("id").single();
    if (error) return dbFail(error, "division");
    await logAudit(supabase, admin.id, "create", "business_divisions", data.id, { name: values.name });
    updateTag(CONTENT_TAG);
    redirect(`/admin/businesses/${data.id}?created=1`);
  } catch (e) {
    return handleActionError(e);
  }
}

export async function deleteDivision(id: string): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("division_id", id);
    if ((count ?? 0) > 0) return fail("Move or delete this division's products first.");
    const { data, error } = await supabase.from("business_divisions").delete().eq("id", id).select("name").maybeSingle();
    if (error) return dbFail(error, "division");
    if (!data) return fail("This division no longer exists.");
    await logAudit(supabase, admin.id, "delete", "business_divisions", id, { name: data.name });
    updateTag(CONTENT_TAG);
    redirect("/admin/businesses");
  } catch (e) {
    return handleActionError(e);
  }
}

// ---------------------------------------------------------------------------
// Products (with features and gallery)
// ---------------------------------------------------------------------------

export async function saveProduct(id: string | null, formData: FormData): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const name = fd.str(formData, "name");
    const parsed = productSchema.safeParse({
      division_id: fd.str(formData, "division_id"),
      name,
      slug: fd.str(formData, "slug") || slugify(name),
      short_description: fd.str(formData, "short_description"),
      full_description: String(formData.get("full_description") ?? ""),
      external_url: fd.str(formData, "external_url"),
      status: fd.str(formData, "status"),
      logo_id: fd.str(formData, "logo_id"),
      screenshot_id: fd.str(formData, "screenshot_id"),
      video_id: fd.str(formData, "video_id"),
      display_order: fd.int(formData, "display_order"),
      is_published: fd.bool(formData, "is_published"),
      features: fd.json(formData, "features") ?? [],
      gallery: fd.json(formData, "gallery") ?? [],
    });
    if (!parsed.success) return zodFail(parsed.error);
    const { features, gallery, ...values } = parsed.data;

    // Nexus rule (CLAUDE.md): a product under development cannot list features as available.
    if (values.status === "Under Development" && features.some((f) => !f.is_planned)) {
      return fail("A product that is Under Development can only list planned features. Tick “Planned” on each feature.", {
        features: "Mark every feature as planned.",
      });
    }

    let productId = id;
    let wasPublished: boolean | null = null;
    if (id) {
      const { data: before } = await supabase.from("products").select("is_published").eq("id", id).maybeSingle();
      if (!before) return fail("This product no longer exists.");
      wasPublished = before.is_published;
      const { error } = await supabase.from("products").update(values).eq("id", id);
      if (error) return dbFail(error, "product");
    } else {
      const { data, error } = await supabase.from("products").insert(values).select("id").single();
      if (error) return dbFail(error, "product");
      productId = data.id;
    }

    // Replace features and gallery with the submitted lists.
    const { error: delF } = await supabase.from("product_features").delete().eq("product_id", productId!);
    if (delF) return dbFail(delF, "feature");
    if (features.length) {
      const { error } = await supabase
        .from("product_features")
        .insert(features.map((f, i) => ({ ...f, product_id: productId!, display_order: i + 1 })));
      if (error) return dbFail(error, "feature");
    }
    const { error: delG } = await supabase.from("product_gallery").delete().eq("product_id", productId!);
    if (delG) return dbFail(delG, "gallery item");
    if (gallery.length) {
      const { error } = await supabase
        .from("product_gallery")
        .insert(gallery.map((media_id, i) => ({ product_id: productId!, media_id, display_order: i + 1 })));
      if (error) return dbFail(error, "gallery item");
    }

    await logAudit(supabase, admin.id, id ? "update" : "create", "products", productId, { name: values.name });
    if (wasPublished !== null && wasPublished !== values.is_published) {
      await logAudit(supabase, admin.id, values.is_published ? "publish" : "unpublish", "products", productId, { name: values.name });
    }
    updateTag(CONTENT_TAG);
    if (!id) redirect(`/admin/products/${productId}?created=1`);
    return ok("Product saved. The website is updated.");
  } catch (e) {
    return handleActionError(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const { admin, supabase } = await requireAdminAction("content");
    const { data, error } = await supabase.from("products").delete().eq("id", id).select("name").maybeSingle();
    if (error) return dbFail(error, "product");
    if (!data) return fail("This product no longer exists.");
    await logAudit(supabase, admin.id, "delete", "products", id, { name: data.name });
    updateTag(CONTENT_TAG);
    redirect("/admin/products");
  } catch (e) {
    return handleActionError(e);
  }
}
