import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";

const ALLOWED: EmailOtpType[] = ["invite", "recovery"];

/** Verifies invite / password-reset links from the admin emails, then asks for a password. */
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const target = request.nextUrl.clone();
  target.search = "";

  if (tokenHash && type && ALLOWED.includes(type)) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      target.pathname = "/admin/set-password";
      return NextResponse.redirect(target);
    }
  }
  target.pathname = "/admin/login";
  target.searchParams.set("error", "link");
  return NextResponse.redirect(target);
}
