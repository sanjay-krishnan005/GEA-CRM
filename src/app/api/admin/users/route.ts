import { NextResponse } from "next/server";
import { sendCrmEmail } from "@/lib/email/resend-client";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type { UserRole } from "@/types/crm";

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview", users: [] });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || ctx.role !== "master_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required" },
      { status: 500 }
    );
  }

  const { data, error } = await admin
    .from("profiles")
    .select(
      "id, email, full_name, role, partner_id, university_id, organization_name, is_active, invited_at, last_sign_in_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ users: data ?? [] });
}

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      mode: "preview",
      invited: true,
      message: "Preview mode: invite recorded locally.",
    });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || ctx.role !== "master_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured" },
      { status: 500 }
    );
  }

  const body = (await request.json()) as {
    email?: string;
    fullName?: string;
    role?: UserRole;
    partnerId?: string | null;
    universityId?: string | null;
    organizationName?: string | null;
  };

  if (!body.email || !body.fullName || !body.role) {
    return NextResponse.json(
      { error: "email, fullName, and role are required" },
      { status: 400 }
    );
  }

  const email = body.email.trim().toLowerCase();
  const appUrl =
    request.headers.get("origin") ||
    process.env.NEXT_PUBLIC_APP_URL ||
    new URL(request.url).origin;

  // Generate Supabase invite link pointing directly to /set-password via token_hash.
  // If user already exists (e.g. re-inviting an unconfirmed account), fall back to a recovery setup link.
  let tokenType: "invite" | "recovery" = "invite";
  let { data: linkData, error: linkError } =
    await admin.auth.admin.generateLink({
      type: "invite",
      email,
      options: {
        redirectTo: `${appUrl}/set-password`,
        data: {
          full_name: body.fullName.trim(),
          role: body.role,
        },
      },
    });

  if (linkError && /already/i.test(linkError.message)) {
    tokenType = "recovery";
    const retry = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: `${appUrl}/set-password` },
    });
    linkData = retry.data;
    linkError = retry.error;
  }

  if (linkError || !linkData?.user) {
    return NextResponse.json(
      { error: linkError?.message || "Failed to invite user" },
      { status: 400 }
    );
  }

  const initials = body.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "GE";

  const { error: profileError } = await admin.from("profiles").upsert({
    id: linkData.user.id,
    email,
    full_name: body.fullName.trim(),
    role: body.role,
    partner_id: body.partnerId ?? null,
    university_id: body.universityId ?? null,
    organization_name: body.organizationName ?? null,
    avatar_initials: initials,
    is_active: true,
    invited_at: new Date().toISOString(),
  });

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  const hashedToken = linkData.properties?.hashed_token;
  const inviteUrl = hashedToken
    ? `${appUrl}/set-password?token_hash=${encodeURIComponent(hashedToken)}&type=${tokenType}`
    : linkData.properties?.action_link || `${appUrl}/set-password`;
  await sendCrmEmail({
    to: email,
    subject: "Welcome to GEA-SK CRM — Activate Your Account",
    template: "vendor_credentials_issued",
    text: `Hello ${body.fullName},\n\nYou have been invited to the GEA-SK CRM (${body.role.replace("_", " ").toUpperCase()} Console).\n\nClick the secure link below to set your password and sign in:\n${inviteUrl}\n\nRegards,\nGEA-SK Administration`,
  });

  await admin.from("audit_logs").insert({
    actor_name: ctx.fullName,
    actor_role: "Super Admin",
    action: "Invited User",
    target_type: "Partner",
    target_ref: email,
    summary: `Issued invite setup link to ${body.fullName} (${body.role}).`,
  });

  return NextResponse.json({
    invited: true,
    userId: linkData.user.id,
    email,
  });
}
