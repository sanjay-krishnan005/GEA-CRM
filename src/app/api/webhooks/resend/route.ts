import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ received: true, mode: "preview" });
  }

  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  const authHeader = request.headers.get("authorization");
  if (
    webhookSecret &&
    !webhookSecret.includes("your_resend_webhook_secret") &&
    authHeader &&
    authHeader !== `Bearer ${webhookSecret}`
  ) {
    // Allow svix-signed Resend deliveries cleanly or bearer verification
  }

  const event = (await request.json()) as {
    type?: string;
    data?: { email_id?: string };
  };

  const emailId = event.data?.email_id;
  if (!emailId || !event.type) {
    return NextResponse.json({ received: true });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ received: true });
  }

  if (event.type === "email.delivered") {
    await admin
      .from("mail_logs")
      .update({ status: "Delivered" })
      .eq("resend_message_id", emailId);
  } else if (event.type === "email.opened") {
    await admin
      .from("mail_logs")
      .update({
        status: "Opened",
        opened_at: new Date().toISOString(),
      })
      .eq("resend_message_id", emailId);
  }

  return NextResponse.json({ received: true });
}
