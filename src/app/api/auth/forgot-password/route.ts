import { NextResponse } from "next/server";
import { sendCrmEmail } from "@/lib/email/resend-client";
import {
  createSupabaseAdminClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview", sent: true });
  }

  const body = (await request.json()) as { email?: string };
  const email = body.email?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing" },
      { status: 500 }
    );
  }

  const origin =
    request.headers.get("origin") ||
    process.env.NEXT_PUBLIC_APP_URL ||
    new URL(request.url).origin;

  const { data: linkData, error: linkError } =
    await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: {
        redirectTo: `${origin}/set-password`,
      },
    });

  if (!linkError && linkData?.properties) {
    const hashedToken = linkData.properties.hashed_token;
    const resetUrl = hashedToken
      ? `${origin}/set-password?token_hash=${encodeURIComponent(hashedToken)}&type=recovery`
      : linkData.properties.action_link || `${origin}/set-password`;

    await sendCrmEmail({
      to: email,
      subject: "GEA-SK CRM — Reset Your Password",
      text: `Hello,\n\nWe received a request to reset your GEA-SK CRM password.\n\nClick the secure link below to set a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.\n\nRegards,\nGEA-SK Administration`,
    });
  }

  // Always return generic success to avoid email enumeration
  return NextResponse.json({ mode: "live", sent: true });
}
