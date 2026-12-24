import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ROLE_METADATA } from "@/config/roles";
import type { UserRole } from "@/types/crm";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback`);
  }

  let verifiedUserId: string | null = null;

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/set-password?error=expired_link`);
    }
    verifiedUserId = data.user.id;
    if (type === "invite" || type === "recovery") {
      return NextResponse.redirect(`${origin}/set-password`);
    }
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/login?error=exchange_failed`);
    }
    verifiedUserId = data.user.id;
  } else {
    return NextResponse.redirect(`${origin}/set-password`);
  }

  if (next && next.startsWith("/")) {
    return NextResponse.redirect(`${origin}${next}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", verifiedUserId)
    .single();

  const role = (profile?.role as UserRole | undefined) ?? "vendor";
  return NextResponse.redirect(`${origin}${ROLE_METADATA[role].dashboardPath}`);
}
