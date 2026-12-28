import { NextResponse } from "next/server";
import {
  mapApplicationRow,
  mapAuditLogRow,
  mapChatMessageRow,
  mapChatThreadRow,
  mapCommissionRow,
  mapCountryRow,
  mapCourseRow,
  mapDocumentRow,
  mapExpenseRow,
  mapIncomeRow,
  mapInvoiceRow,
  mapLoginHistoryRow,
  mapMailLogRow,
  mapNotificationRow,
  mapOperationNoteRow,
  mapPartnerRow,
  mapUniversityRow,
} from "@/lib/crm/mappers";
import {
  createSupabaseServerClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type {
  PartnerPayoutRule,
  VendorPortalProfile,
} from "@/features/crm-store/crm-types";

export async function GET(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview" });
  }

  const supabase = await createSupabaseServerClient();
  const ctx = await getServerAuthContext();
  if (!supabase || !ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  if (searchParams.get("scope") === "chat") {
    const [threadsRes, messagesRes] = await Promise.all([
      supabase.from("chat_threads").select("*").order("updated_at", { ascending: false }),
      supabase.from("chat_messages").select("*").order("sent_at", { ascending: true }),
    ]);

    const msgsByThread = new Map<string, ReturnType<typeof mapChatMessageRow>[]>();
    for (const m of messagesRes.data ?? []) {
      const tid = String(m.thread_id);
      const list = msgsByThread.get(tid) ?? [];
      list.push(mapChatMessageRow(m));
      msgsByThread.set(tid, list);
    }

    return NextResponse.json({
      mode: "live",
      chatThreads: (threadsRes.data ?? []).map((t) =>
        mapChatThreadRow(t, msgsByThread.get(String(t.id)) ?? [])
      ),
    });
  }

  const isUni = ctx.role === "university";
  const isVendor = ctx.role === "vendor";
  const isAdmin = ctx.role === "master_admin";

  const [
    countriesRes,
    universitiesRes,
    coursesRes,
    partnersRes,
    rulesRes,
    appsRes,
    docsRes,
    invoicesRes,
    commissionsRes,
    expensesRes,
    incomesRes,
    notesRes,
    mailsRes,
    threadsRes,
    messagesRes,
    notifRes,
    auditRes,
    loginRes,
  ] = await Promise.all([
    supabase.from("master_countries").select("*").order("created_at", { ascending: true }),
    supabase.from("universities").select("*").order("created_at", { ascending: true }),
    isUni ? Promise.resolve({ data: [] }) : supabase.from("master_courses").select("*").order("created_at", { ascending: true }),
    isUni ? Promise.resolve({ data: [] }) : supabase.from("partners").select("*").order("created_at", { ascending: true }),
    isUni ? Promise.resolve({ data: [] }) : supabase.from("partner_payout_rules").select("*").order("created_at", { ascending: true }),
    isUni
      ? supabase
          .from("university_applications_v")
          .select("*")
          .neq("status", "Draft")
          .order("updated_at", { ascending: false })
      : isVendor
        ? supabase.from("applications").select("*").order("updated_at", { ascending: false })
        : supabase
            .from("applications")
            .select("*")
            .neq("status", "Draft")
            .order("updated_at", { ascending: false }),
    supabase.from("application_documents").select("*").order("uploaded_at", { ascending: true }),
    isUni ? Promise.resolve({ data: [] }) : supabase.from("student_invoices").select("*").order("created_at", { ascending: false }),
    isAdmin
      ? supabase.from("commission_statements").select("*").order("updated_at", { ascending: false })
      : isVendor
        ? supabase.from("partner_commissions_v").select("*").order("updated_at", { ascending: false })
        : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("master_expenses").select("*").order("date", { ascending: false }) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("master_incomes").select("*").order("date", { ascending: false }) : Promise.resolve({ data: [] }),
    isAdmin || ctx.role === "operation"
      ? supabase.from("operation_notes").select("*").order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase.from("mail_logs").select("*").order("sent_at", { ascending: false }),
    supabase.from("chat_threads").select("*").order("updated_at", { ascending: false }),
    supabase.from("chat_messages").select("*").order("sent_at", { ascending: true }),
    supabase.from("notifications").select("*").order("created_at", { ascending: false }),
    isAdmin ? supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
    supabase.from("login_history").select("*").order("created_at", { ascending: false }).limit(25),
  ]);

  const rulesByPartner = new Map<string, PartnerPayoutRule[]>();
  for (const r of rulesRes.data ?? []) {
    const pid = String(r.partner_id);
    const list = rulesByPartner.get(pid) ?? [];
    list.push({
      id: String(r.id),
      levelOrProgram: String(r.level_or_program),
      commissionType: r.commission_type === "Fixed" ? "Fixed" : "Percentage",
      amountOrRate: String(r.amount_or_rate),
      currency: String(r.currency ?? "INR"),
      notes: r.notes ?? undefined,
    });
    rulesByPartner.set(pid, list);
  }

  const docsByApp = new Map<string, ReturnType<typeof mapDocumentRow>[]>();
  for (const d of docsRes.data ?? []) {
    const appId = String(d.application_id);
    const list = docsByApp.get(appId) ?? [];
    list.push(mapDocumentRow(d));
    docsByApp.set(appId, list);
  }

  const msgsByThread = new Map<string, ReturnType<typeof mapChatMessageRow>[]>();
  for (const m of messagesRes.data ?? []) {
    const tid = String(m.thread_id);
    const list = msgsByThread.get(tid) ?? [];
    list.push(mapChatMessageRow(m));
    msgsByThread.set(tid, list);
  }

  const partners = (partnersRes.data ?? []).map((p) =>
    mapPartnerRow(p, rulesByPartner.get(String(p.id)) ?? [])
  );

  const ownPartner =
    (ctx.partnerId ? partners.find((p) => p.id === ctx.partnerId) : undefined) ??
    partners.find((p) => p.email.toLowerCase() === ctx.email.toLowerCase()) ??
    partners[0];

  const vendorProfile: VendorPortalProfile | undefined = isVendor
    ? {
        fullName: ctx.fullName,
        email: ctx.email,
        roleLabel: "Partner Agent",
        timezone: "IST (Asia/Kolkata)",
        avatarInitials: ctx.avatarInitials,
        partnerCode: ownPartner?.partnerCode ?? "PENDING",
        vendorName:
          ownPartner?.name ?? ctx.organizationName ?? ctx.fullName,
        contactPerson: ownPartner?.contactPerson ?? ctx.fullName,
        contactNumber1: ownPartner?.contactNumber1 ?? "",
        contactNumber2: ownPartner?.contactNumber2 ?? "",
        vendorEmail: ownPartner?.email ?? ctx.email,
        website: ownPartner?.website ?? "",
        address: ownPartner?.address ?? "",
        district: ownPartner?.district ?? "",
        city: ownPartner?.city ?? "",
        stateProvince: ownPartner?.state ?? "",
        country: ownPartner?.country ?? "",
      }
    : undefined;

  return NextResponse.json({
    mode: "live",
    role: ctx.role,
    partners,
    vendorProfile,
    applications: (appsRes.data ?? []).map((a) =>
      mapApplicationRow(a, docsByApp.get(String(a.id)) ?? [], isUni)
    ),
    invoices: (invoicesRes.data ?? []).map(mapInvoiceRow),
    commissions: (commissionsRes.data ?? []).map(mapCommissionRow),
    expenses: (expensesRes.data ?? []).map(mapExpenseRow),
    incomes: (incomesRes.data ?? []).map(mapIncomeRow),
    operationNotes: (notesRes.data ?? []).map(mapOperationNoteRow),
    mailLogs: (mailsRes.data ?? []).map(mapMailLogRow),
    chatThreads: (threadsRes.data ?? []).map((t) =>
      mapChatThreadRow(t, msgsByThread.get(String(t.id)) ?? [])
    ),
    notifications: (notifRes.data ?? []).map(mapNotificationRow),
    auditLogs: (auditRes.data ?? []).map(mapAuditLogRow),
    countries: (countriesRes.data ?? []).map(mapCountryRow),
    universities: (universitiesRes.data ?? []).map((u) =>
      mapUniversityRow(u, coursesRes.data ?? [])
    ),
    masterCourses: (coursesRes.data ?? []).map(mapCourseRow),
    loginHistory: (loginRes.data ?? []).map(mapLoginHistoryRow),
  });
}
