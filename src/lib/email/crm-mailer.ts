import type { SupabaseClient } from "@supabase/supabase-js";
import type { MailTrackEntry } from "@/features/crm-store/crm-types";
import {
  getCentralAuditEmail,
  isPlaceholderEmail,
  normalizeEmailList,
  sendCrmEmail,
  type EmailNotificationTemplate,
} from "@/lib/email/resend-client";

export interface ResolvedRoleDirectory {
  masterEmails: string[];
  operationEmails: string[];
  vendorEmails: string[];
  universityEmails: string[];
}

export async function resolveCrmDirectory(
  admin: SupabaseClient,
  opts?: { partnerId?: string | null; universityId?: string | null }
): Promise<ResolvedRoleDirectory> {
  const [profilesRes, partnerRes, uniRes] = await Promise.all([
    admin
      .from("profiles")
      .select("email, role, partner_id, university_id")
      .eq("is_active", true),
    opts?.partnerId
      ? admin
          .from("partners")
          .select("email")
          .eq("id", opts.partnerId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    opts?.universityId
      ? admin
          .from("universities")
          .select("admissions_email")
          .eq("id", opts.universityId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const rows = profilesRes.data ?? [];

  const envCentral = getCentralAuditEmail();
  const masterEmails = normalizeEmailList([
    ...rows.filter((r) => r.role === "master_admin").map((r) => r.email),
    isPlaceholderEmail(envCentral) ? null : envCentral,
  ]);

  const envOps = process.env.OPERATION_TEAM_EMAIL;
  const rawOpEmails = normalizeEmailList([
    ...rows.filter((r) => r.role === "operation").map((r) => r.email),
    isPlaceholderEmail(envOps) ? null : envOps,
  ]);
  const operationEmails =
    rawOpEmails.length > 0 ? rawOpEmails : masterEmails;

  const vendorEmails = normalizeEmailList([
    partnerRes.data?.email,
    ...rows
      .filter(
        (r) =>
          r.role === "vendor" &&
          opts?.partnerId &&
          r.partner_id === opts.partnerId
      )
      .map((r) => r.email),
  ]);

  const rawUniProfileEmails = normalizeEmailList(
    rows
      .filter(
        (r) =>
          r.role === "university" &&
          opts?.universityId &&
          r.university_id === opts.universityId
      )
      .map((r) => r.email)
  );
  const universityEmails =
    rawUniProfileEmails.length > 0
      ? rawUniProfileEmails
      : normalizeEmailList([uniRes.data?.admissions_email]);

  return {
    masterEmails,
    operationEmails,
    vendorEmails,
    universityEmails,
  };
}

export async function dispatchAndLogCrmEmail(
  admin: SupabaseClient,
  params: {
    applicationId?: string | null;
    appRef?: string | null;
    fromRole: MailTrackEntry["fromRole"];
    fromEmail: string;
    toRole: MailTrackEntry["toRole"];
    to: string[];
    cc?: string[];
    subject: string;
    bodyText: string;
    template?: EmailNotificationTemplate;
  }
) {
  const toList = normalizeEmailList(params.to);
  const toLower = new Set(toList.map((e) => e.toLowerCase()));
  const ccList = normalizeEmailList(params.cc ?? []).filter(
    (e) => !toLower.has(e.toLowerCase())
  );

  // If no explicit primary recipient exists yet, fall back to CC recipients so audit mail still delivers
  const finalTo = toList.length > 0 ? toList : ccList;
  const finalCc = toList.length > 0 ? ccList : [];

  const sent =
    finalTo.length > 0
      ? await sendCrmEmail({
          to: finalTo,
          cc: finalCc,
          subject: params.subject,
          text: params.bodyText,
          template: params.template ?? "crm_tracked_message",
        })
      : {
          sent: false,
          queued: false,
          messageId: `skipped-${Date.now()}`,
          status: "Queued" as const,
        };

  const { data: mailRow } = await admin
    .from("mail_logs")
    .insert({
      application_id: params.applicationId || null,
      app_ref: params.appRef || null,
      from_role: params.fromRole,
      from_email: params.fromEmail,
      to_role: params.toRole,
      to_email: finalTo.join(", ") || "No recipient configured",
      cc_central: finalCc.length > 0,
      cc_email: finalCc.length > 0 ? finalCc.join(", ") : null,
      subject: params.subject,
      body_preview: params.bodyText,
      resend_message_id: sent.messageId,
      status: sent.status,
    })
    .select("*")
    .single();

  return { sent, mailRow };
}
