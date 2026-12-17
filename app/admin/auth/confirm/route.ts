import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";

const ALLOWED: EmailOtpType[] = ["invite", "recovery", "email_change"];

/**
 * Verifies the links in the admin emails: invites and password resets go on to
 * choose a password; email-change confirmations go back to the account page.
 */
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const target = request.nextUrl.clone();
  target.search = "";

  if (tokenHash && type && ALLOWED.includes(type)) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      if (type === "email_change") {
        target.pathname = "/admin/account";
        target.searchParams.set("email", "confirmed");
      } else {
        target.pathname = "/admin/set-password";
      }
      return NextResponse.redirect(target);
    }
  }
  target.pathname = "/admin/login";
  target.searchParams.set("error", "link");
  return NextResponse.redirect(target);
}
