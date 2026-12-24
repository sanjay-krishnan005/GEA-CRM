import { Resend } from "resend";

export type EmailNotificationTemplate =
  | "vendor_credentials_issued"
  | "reviewer_assignment_blinded"
  | "reviewer_reminder_followup"
  | "application_decision_issued"
  | "clarification_requested"
  | "crm_tracked_message";

export interface OutboundEmailPayload {
  to: string | string[];
  cc?: string[];
  subject: string;
  html?: string;
  text: string;
  template?: EmailNotificationTemplate;
  variables?: Record<string, string>;
}

export interface EmailSendResult {
  sent: boolean;
  queued: boolean;
  messageId: string;
  status: "Queued" | "Sent";
}

const PLACEHOLDER_EMAILS = new Set([
  "central-audit@gea-sk.com",
  "operations@gea-sk.com",
  "admissions@kth.se",
  "partner@gea-sk.com",
  "notifications@gea-sk.com",
]);

export function isPlaceholderEmail(email?: string | null): boolean {
  if (!email) return true;
  return PLACEHOLDER_EMAILS.has(email.trim().toLowerCase());
}

export function normalizeEmailList(list: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const clean = (item ?? "").trim();
    if (!clean || !clean.includes("@")) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

export function getCentralAuditEmail(): string {
  return process.env.CENTRAL_AUDIT_EMAIL || "central-audit@gea-sk.com";
}

export function getResendFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL || "notifications@gea-sk.com";
}

export function isResendConfigured(): boolean {
  const key = process.env.RESEND_API_KEY;
  return Boolean(key && !key.includes("re_your_resend_api_key"));
}

export async function sendCrmEmail(
  payload: OutboundEmailPayload
): Promise<EmailSendResult> {
  const rawTo = Array.isArray(payload.to) ? payload.to : [payload.to];
  const toList = normalizeEmailList(rawTo);
  const toLower = new Set(toList.map((e) => e.toLowerCase()));
  const ccList = normalizeEmailList(payload.cc ?? []).filter(
    (e) => !toLower.has(e.toLowerCase())
  );

  if (!isResendConfigured() || toList.length === 0) {
    return {
      sent: false,
      queued: true,
      messageId: `preview-msg-${Date.now()}`,
      status: toList.length === 0 ? "Queued" : "Sent",
    };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: `GEA-SK CRM <${getResendFromEmail()}>`,
    to: toList,
    cc: ccList.length > 0 ? ccList : undefined,
    subject: payload.subject,
    text: payload.text,
    html:
      payload.html ??
      `<div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827"><p>${payload.text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/\n/g, "<br/>")}</p><hr style="border:none;border-top:1px solid #E5E7EB;margin:16px 0"/><p style="font-size:12px;color:#6B7280">GEA-SK Global Education Alliance CRM</p></div>`,
  });

  if (error) {
    console.error("Resend dispatch error:", error.message);
    return {
      sent: false,
      queued: true,
      messageId: `err-${Date.now()}`,
      status: "Queued",
    };
  }

  return {
    sent: true,
    queued: true,
    messageId: data?.id ?? `resend-${Date.now()}`,
    status: "Sent",
  };
}
