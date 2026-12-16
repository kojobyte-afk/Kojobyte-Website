"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { enquirySchema, type EnquiryField, type EnquiryFormState } from "@/lib/validation/enquiry";
import { createServiceClient } from "@/lib/supabase/admin";

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000; // 5 per IP per hour
const SEND_FAILED =
  "Sorry, we could not send your enquiry right now. Please try again shortly, or call us on 0505 916 992.";

function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "kojobyte-dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function submitEnquiry(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    category: String(formData.get("category") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { status: "success", message: "Thank you. Your enquiry has been received." };
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    const fieldErrors: Partial<Record<EnquiryField, string>> = {};
    for (const [key, msgs] of Object.entries(flat)) {
      if (msgs?.[0]) fieldErrors[key as EnquiryField] = msgs[0];
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors, values: raw };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ipHash = hashIp(ip);
  const supabase = createServiceClient();

  // Rate limit: at most 5 enquiries per IP per hour, counted in the database
  // so it holds across server instances.
  const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
  const { count, error: countError } = await supabase
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (countError) {
    console.error("[enquiry] rate-limit check failed", countError.message);
    return { status: "error", message: SEND_FAILED, values: raw };
  }
  if ((count ?? 0) >= RATE_LIMIT) {
    return {
      status: "error",
      message: "You have sent several enquiries recently. Please try again in an hour, or call us on 0505 916 992.",
      values: raw,
    };
  }

  const { error: insertError } = await supabase.from("enquiries").insert({
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone ?? null,
    category: parsed.data.category,
    subject: parsed.data.subject,
    message: parsed.data.message,
    ip_hash: ipHash,
  });
  if (insertError) {
    console.error("[enquiry] insert failed", insertError.message);
    return { status: "error", message: SEND_FAILED, values: raw };
  }

  return {
    status: "success",
    message: "Thank you for contacting KOJOBYTE Technologies. Your enquiry has been received and our team will get back to you.",
  };
}
