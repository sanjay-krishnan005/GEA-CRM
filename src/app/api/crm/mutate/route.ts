import { NextResponse } from "next/server";
import {
  mapChatMessageRow,
  mapChatThreadRow,
  mapCountryRow,
  mapCourseRow,
  mapExpenseRow,
  mapInvoiceRow,
  mapMailLogRow,
  mapOperationNoteRow,
  mapPartnerRow,
} from "@/lib/crm/mappers";
import { dispatchAndLogCrmEmail, resolveCrmDirectory } from "@/lib/email/crm-mailer";
import { isPlaceholderEmail } from "@/lib/email/resend-client";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "preview" });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY required" },
      { status: 500 }
    );
  }

  const body = (await request.json()) as {
    type: string;
    payload: Record<string, unknown>;
  };
  const p = body.payload ?? {};

  switch (body.type) {
    case "add_partner": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const { data: partner, error } = await admin
        .from("partners")
        .insert({
          partner_code: "",
          name: p.name,
          contact_person: p.contactPerson,
          email: p.email,
          contact_number_1: p.contactNumber1,
          contact_number_2: p.contactNumber2 ?? null,
          district: p.district,
          city: p.city,
          state: p.state,
          country: p.country,
          address: p.address ?? null,
          website: p.website ?? null,
          bank_details: p.bankDetails ?? {},
          agreement: p.agreement ?? {},
        })
        .select("*")
        .single();

      if (error || !partner) {
        return NextResponse.json(
          { error: error?.message || "Failed to add partner" },
          { status: 500 }
        );
      }

      const rules = (p.payoutSheet as Array<Record<string, unknown>> | undefined) ?? [];
      if (rules.length > 0) {
        await admin.from("partner_payout_rules").insert(
          rules.map((r) => ({
            partner_id: partner.id,
            level_or_program: r.levelOrProgram,
            commission_type: r.commissionType,
            amount_or_rate: r.amountOrRate,
            currency: r.currency ?? "INR",
            notes: r.notes ?? null,
          }))
        );
      }
      return NextResponse.json({
        id: partner.id,
        partnerCode: partner.partner_code,
        partner: mapPartnerRow(
          partner,
          (p.payoutSheet as Array<Record<string, unknown>> | undefined)?.map(
            (r, idx) => ({
              id: `rule-${idx}`,
              levelOrProgram: String(r.levelOrProgram ?? ""),
              commissionType: r.commissionType === "Fixed" ? "Fixed" : "Percentage",
              amountOrRate: String(r.amountOrRate ?? ""),
              currency: String(r.currency ?? "INR"),
              notes: r.notes ? String(r.notes) : undefined,
            })
          ) ?? []
        ),
      });
    }

    case "update_partner": {
      const targetPartnerId = String(p.partnerId || ctx.partnerId || "");
      if (
        !targetPartnerId ||
        (ctx.role !== "master_admin" &&
          !(ctx.role === "vendor" && targetPartnerId === ctx.partnerId))
      ) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const patch = (p.patch ?? {}) as Record<string, unknown>;
      const updateObj: Record<string, unknown> = {};
      if (patch.name !== undefined) updateObj.name = patch.name;
      if (patch.contactPerson !== undefined) updateObj.contact_person = patch.contactPerson;
      if (patch.email !== undefined) updateObj.email = patch.email;
      if (patch.contactNumber1 !== undefined) updateObj.contact_number_1 = patch.contactNumber1;
      if (patch.contactNumber2 !== undefined) updateObj.contact_number_2 = patch.contactNumber2 || null;
      if (patch.district !== undefined) updateObj.district = patch.district;
      if (patch.city !== undefined) updateObj.city = patch.city;
      if (patch.state !== undefined) updateObj.state = patch.state;
      if (patch.country !== undefined) updateObj.country = patch.country;
      if (patch.address !== undefined) updateObj.address = patch.address || null;
      if (patch.website !== undefined) updateObj.website = patch.website || null;
      if (patch.logoStorageKey !== undefined) updateObj.logo_storage_key = patch.logoStorageKey || null;
      if (patch.bankDetails !== undefined) updateObj.bank_details = patch.bankDetails;
      if (patch.agreement !== undefined) updateObj.agreement = patch.agreement;

      if (Object.keys(updateObj).length > 0) {
        const { error: updErr } = await admin
          .from("partners")
          .update(updateObj)
          .eq("id", targetPartnerId);
        if (updErr) {
          return NextResponse.json({ error: updErr.message }, { status: 500 });
        }
      }

      if (ctx.role === "master_admin" && Array.isArray(patch.payoutSheet)) {
        await admin
          .from("partner_payout_rules")
          .delete()
          .eq("partner_id", targetPartnerId);
        const rules = patch.payoutSheet as Array<Record<string, unknown>>;
        if (rules.length > 0) {
          await admin.from("partner_payout_rules").insert(
            rules.map((r) => ({
              partner_id: targetPartnerId,
              level_or_program: r.levelOrProgram,
              commission_type: r.commissionType === "Fixed" ? "Fixed" : "Percentage",
              amount_or_rate: String(r.amountOrRate ?? ""),
              currency: String(r.currency ?? "INR"),
              notes: r.notes ?? null,
            }))
          );
        }
      }

      const [partnerRes, rulesRes] = await Promise.all([
        admin.from("partners").select("*").eq("id", targetPartnerId).single(),
        admin
          .from("partner_payout_rules")
          .select("*")
          .eq("partner_id", targetPartnerId)
          .order("created_at", { ascending: true }),
      ]);

      return NextResponse.json({
        ok: true,
        partner: partnerRes.data
          ? mapPartnerRow(
              partnerRes.data,
              (rulesRes.data ?? []).map((r) => ({
                id: String(r.id),
                levelOrProgram: String(r.level_or_program),
                commissionType: r.commission_type === "Fixed" ? "Fixed" : "Percentage",
                amountOrRate: String(r.amount_or_rate),
                currency: String(r.currency ?? "INR"),
                notes: r.notes ?? undefined,
              }))
            )
          : undefined,
      });
    }

    case "update_my_profile": {
      const profileUpdate: Record<string, unknown> = {};
      if (typeof p.fullName === "string" && p.fullName.trim()) {
        profileUpdate.full_name = p.fullName.trim();
      }
      if (typeof p.avatarInitials === "string" && p.avatarInitials.trim()) {
        profileUpdate.avatar_initials = p.avatarInitials.trim().slice(0, 4);
      }
      if (typeof p.timezone === "string" && p.timezone.trim()) {
        profileUpdate.timezone = p.timezone.trim();
      }
      if (typeof p.organizationName === "string" && p.organizationName.trim()) {
        profileUpdate.organization_name = p.organizationName.trim();
      }
      if (Object.keys(profileUpdate).length > 0) {
        const { error: profErr } = await admin
          .from("profiles")
          .update(profileUpdate)
          .eq("id", ctx.userId);
        if (profErr) {
          return NextResponse.json({ error: profErr.message }, { status: 500 });
        }
      }
      return NextResponse.json({ ok: true });
    }

    case "mark_notification_read": {
      const notificationId = String(p.notificationId || "");
      const roleKey = ctx.role;
      if (!notificationId) {
        return NextResponse.json({ error: "notificationId required" }, { status: 400 });
      }
      const { data: notif } = await admin
        .from("notifications")
        .select("id, read_by_roles")
        .eq("id", notificationId)
        .maybeSingle();
      if (notif) {
        const current = Array.isArray(notif.read_by_roles)
          ? (notif.read_by_roles as string[])
          : [];
        if (!current.includes(roleKey)) {
          await admin
            .from("notifications")
            .update({ read_by_roles: [...current, roleKey] })
            .eq("id", notificationId);
        }
      }
      return NextResponse.json({ ok: true });
    }

    case "mark_all_notifications_read": {
      const roleKey = ctx.role;
      const { data: list } = await admin
        .from("notifications")
        .select("id, read_by_roles")
        .contains("target_roles", [roleKey]);
      const updates = (list ?? [])
        .filter((n) => {
          const cur = Array.isArray(n.read_by_roles) ? (n.read_by_roles as string[]) : [];
          return !cur.includes(roleKey);
        })
        .map((n) => {
          const cur = Array.isArray(n.read_by_roles) ? (n.read_by_roles as string[]) : [];
          return admin
            .from("notifications")
            .update({ read_by_roles: [...cur, roleKey] })
            .eq("id", n.id);
        });
      await Promise.all(updates);
      return NextResponse.json({ ok: true });
    }

    case "delete_partner": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin.from("partners").delete().eq("id", String(p.partnerId));
      return NextResponse.json({ ok: true });
    }

    case "add_invoice": {
      if (!["master_admin", "vendor"].includes(ctx.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const partnerId =
        ctx.role === "vendor" ? ctx.partnerId : String(p.partnerId || ctx.partnerId);
      const { data: partner } = await admin
        .from("partners")
        .select("id, partner_code, name")
        .eq("id", partnerId)
        .single();
      if (!partner) {
        return NextResponse.json({ error: "Partner not found" }, { status: 404 });
      }

      const amountInvoiced = Number(p.amountInvoiced ?? 0);
      const received = Number(p.amountReceivedFromStudent ?? 0);
      const paymentStatus =
        received >= amountInvoiced && amountInvoiced > 0
          ? "Paid"
          : received > 0
            ? "Partially Paid"
            : "Pending Reconciliation";

      let appRef: string | null = null;
      let studentName: string | null = null;
      if (p.applicationId) {
        const { data: app } = await admin
          .from("applications")
          .select("app_ref, first_name, last_name")
          .eq("id", String(p.applicationId))
          .single();
        if (app) {
          appRef = app.app_ref;
          studentName = `${app.first_name} ${app.last_name}`;
        }
      }

      const { data: inv, error } = await admin
        .from("student_invoices")
        .insert({
          invoice_number: "",
          invoice_date: p.invoiceDate,
          application_id: p.applicationId || null,
          app_ref: appRef,
          student_name: studentName,
          partner_id: partner.id,
          partner_code: partner.partner_code,
          vendor_name: partner.name,
          sub_vendor_name: p.subVendorName || null,
          particular: p.particular,
          amount_invoiced: amountInvoiced,
          amount_received_from_student: received,
          currency: p.currency ?? "INR",
          payment_status: paymentStatus,
          invoice_pdf_name: p.invoicePdfName,
          invoice_pdf_storage_key: p.invoicePdfStorageKey ?? null,
          created_by_role: ctx.role === "master_admin" ? "master" : "vendor",
        })
        .select("*")
        .single();

      if (error || !inv) {
        return NextResponse.json(
          { error: error?.message || "Failed to create invoice" },
          { status: 500 }
        );
      }

      return NextResponse.json({ id: inv.id, invoiceNumber: inv.invoice_number, invoice: mapInvoiceRow(inv) });
    }

    case "reconcile_invoice": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin
        .from("student_invoices")
        .update({
          payment_status: p.paymentStatus,
          amount_received_from_student: p.amountReceivedFromStudent,
          reconciliation_note: p.reconciliationNote ?? null,
        })
        .eq("id", String(p.invoiceId));
      return NextResponse.json({ ok: true });
    }

    case "update_commission_stage": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin
        .from("commission_statements")
        .update({
          stage: p.stage,
          settlement_ref: p.settlementRef ?? null,
        })
        .eq("id", String(p.commissionId));
      return NextResponse.json({ ok: true });
    }

    case "add_expense": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const { data: exp } = await admin.from("master_expenses").insert({
        date: p.date,
        particular: p.particular,
        category: p.category,
        amount: p.amount,
        currency: p.currency ?? "INR",
        status: p.status ?? "Pending",
        invoice_ref: p.invoiceRef ?? null,
      }).select("*").single();
      return NextResponse.json({ ok: true, expense: exp ? mapExpenseRow(exp) : undefined });
    }

    case "update_expense_status": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin
        .from("master_expenses")
        .update({ status: p.status })
        .eq("id", String(p.expenseId));
      return NextResponse.json({ ok: true });
    }

    case "delete_expense": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin.from("master_expenses").delete().eq("id", String(p.expenseId));
      return NextResponse.json({ ok: true });
    }

    case "send_mail": {
      const rawToEmail = typeof p.toEmail === "string" ? p.toEmail.trim() : "";
      const rawFromEmail = typeof p.fromEmail === "string" ? p.fromEmail.trim() : "";
      const toRole = String(
        p.toRole ?? "Central (Super Admin & Operation)"
      ) as "Vendor" | "Central (Super Admin & Operation)" | "University";
      const ccCentral = p.ccCentral !== false;

      let partnerId: string | null = ctx.partnerId;
      let universityId: string | null = ctx.universityId;
      if (typeof p.applicationId === "string" && p.applicationId) {
        const { data: appRefRow } = await admin
          .from("applications")
          .select("partner_id, university_id")
          .eq("id", p.applicationId)
          .maybeSingle();
        if (appRefRow) {
          partnerId = appRefRow.partner_id ?? partnerId;
          universityId = appRefRow.university_id ?? universityId;
        }
      }

      const dir = await resolveCrmDirectory(admin, { partnerId, universityId });

      let toList: string[];
      if (rawToEmail && !isPlaceholderEmail(rawToEmail)) {
        toList = [rawToEmail];
      } else if (toRole === "Vendor") {
        toList = dir.vendorEmails;
      } else if (toRole === "University") {
        toList = dir.universityEmails;
      } else {
        toList = dir.operationEmails;
      }

      const ccList = ccCentral
        ? toRole === "Central (Super Admin & Operation)"
          ? dir.masterEmails
          : [...dir.masterEmails, ...dir.operationEmails]
        : [];

      const fromEmail =
        rawFromEmail && !isPlaceholderEmail(rawFromEmail)
          ? rawFromEmail
          : ctx.email;

      const { sent, mailRow } = await dispatchAndLogCrmEmail(admin, {
        applicationId: typeof p.applicationId === "string" ? p.applicationId : null,
        appRef: typeof p.appRef === "string" ? p.appRef : null,
        fromRole: (p.fromRole as "Vendor" | "Super Admin" | "Operation" | "University") ?? "Super Admin",
        fromEmail,
        toRole,
        to: toList,
        cc: ccList,
        subject: String(p.subject ?? "GEA-SK CRM Update"),
        bodyText: String(p.bodyPreview ?? ""),
        template: "crm_tracked_message",
      });

      return NextResponse.json({
        ok: true,
        messageId: sent.messageId,
        mailLog: mailRow ? mapMailLogRow(mailRow) : undefined,
      });
    }

    case "start_chat": {
      const threadPartnerId =
        ctx.role === "vendor"
          ? ctx.partnerId
          : (typeof p.partnerId === "string" && p.partnerId ? p.partnerId : null);
      const { data: thread, error: threadErr } = await admin
        .from("chat_threads")
        .insert({
          partner_id: threadPartnerId,
          university_id: ctx.universityId,
          recipient: p.recipient,
          subject: p.subject,
          channel: p.linkToGchat ? "CRM + Google Chat" : "Internal CRM",
          unread: false,
        })
        .select("*")
        .single();
      if (threadErr || !thread) {
        return NextResponse.json(
          { error: threadErr?.message || "Failed to start chat thread" },
          { status: 500 }
        );
      }
      const { data: firstMsg } = await admin
        .from("chat_messages")
        .insert({
          thread_id: thread.id,
          sender_name: p.senderName || ctx.fullName,
          sender_role: p.senderRole || "admin",
          body: p.message,
          attachment_name: p.attachmentName ?? null,
          gchat_synced: Boolean(p.linkToGchat),
        })
        .select("*")
        .single();
      return NextResponse.json({
        id: thread.id,
        thread: mapChatThreadRow(
          thread,
          firstMsg ? [mapChatMessageRow(firstMsg)] : []
        ),
      });
    }

    case "reply_chat": {
      const nowIso = new Date().toISOString();
      const [msgRes] = await Promise.all([
        admin
          .from("chat_messages")
          .insert({
            thread_id: String(p.threadId),
            sender_name: p.senderName || ctx.fullName,
            sender_role: p.senderRole || "admin",
            body: p.body,
            gchat_synced: true,
          })
          .select("*")
          .single(),
        admin
          .from("chat_threads")
          .update({ updated_at: nowIso })
          .eq("id", String(p.threadId)),
      ]);
      if (msgRes.error) {
        return NextResponse.json(
          { error: msgRes.error.message },
          { status: 500 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: msgRes.data ? mapChatMessageRow(msgRes.data) : undefined,
      });
    }

    case "add_note": {
      if (!["master_admin", "operation"].includes(ctx.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const { data: noteRow } = await admin.from("operation_notes").insert({
        application_id: p.applicationId,
        app_ref: p.appRef,
        student_name: p.studentName,
        target_role: p.targetRole,
        note: p.note,
        follow_up_date: p.followUpDate,
        status: "Open",
        created_by: ctx.fullName,
      }).select("*").single();
      return NextResponse.json({ ok: true, note: noteRow ? mapOperationNoteRow(noteRow) : undefined });
    }

    case "toggle_note": {
      if (!["master_admin", "operation"].includes(ctx.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin
        .from("operation_notes")
        .update({ status: p.nextStatus })
        .eq("id", String(p.noteId));
      return NextResponse.json({ ok: true });
    }

    case "delete_note": {
      if (!["master_admin", "operation"].includes(ctx.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      await admin.from("operation_notes").delete().eq("id", String(p.noteId));
      return NextResponse.json({ ok: true });
    }

    case "add_country":
    case "toggle_country":
    case "delete_country":
    case "add_course":
    case "delete_course": {
      if (ctx.role !== "master_admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (body.type === "add_country") {
        const { data: country } = await admin.from("master_countries").insert({
          name: p.name,
          iso_code: p.isoCode,
          currency: p.currency,
          active: p.active ?? true,
        }).select("*").single();
        return NextResponse.json({ ok: true, country: country ? mapCountryRow(country) : undefined });
      } else if (body.type === "toggle_country") {
        await admin
          .from("master_countries")
          .update({ active: p.active })
          .eq("id", String(p.countryId));
      } else if (body.type === "delete_country") {
        await admin.from("master_countries").delete().eq("id", String(p.countryId));
      } else if (body.type === "add_course") {
        const { data: course } = await admin.from("master_courses").insert({
          university_id: p.universityId,
          university_name: p.universityName,
          country: p.country,
          study_level: p.studyLevel,
          course_name: p.courseName,
          annual_tuition: p.annualTuition,
          currency: p.currency ?? "INR",
          gross_commission_percent: p.grossCommissionPercent,
          partner_share_percent: p.partnerSharePercent,
          active: true,
        }).select("*").single();
        return NextResponse.json({ ok: true, course: course ? mapCourseRow(course) : undefined });
      } else if (body.type === "delete_course") {
        await admin.from("master_courses").delete().eq("id", String(p.courseId));
      }
      return NextResponse.json({ ok: true });
    }

    default:
      return NextResponse.json({ error: "Unknown mutation" }, { status: 400 });
  }
}
