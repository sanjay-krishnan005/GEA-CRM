import { NextResponse } from "next/server";
import { headers } from "next/headers";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview" });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, skipped: "no_service_key" });
  }

  const h = await headers();
  const forwardedFor = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "Direct";
  const ua = h.get("user-agent") || "Unknown Browser";

  const now = new Date();
  const dateLabel = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });

  await admin.from("login_history").insert({
    user_id: ctx.userId,
    partner_id: ctx.partnerId,
    date_label: dateLabel,
    time_and_ip: `${timeStr} IST · ${forwardedFor}`,
    device: ua.slice(0, 80),
    status: "Success",
  });

  await admin
    .from("profiles")
    .update({ last_sign_in_at: now.toISOString() })
    .eq("id", ctx.userId);

  return NextResponse.json({ ok: true });
}
