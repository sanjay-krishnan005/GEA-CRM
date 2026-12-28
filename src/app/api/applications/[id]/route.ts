import { NextResponse } from "next/server";
import type { CreateApplicationInput } from "@/features/crm-store/crm-store";
import type { SingleEntryDocument } from "@/features/crm-store/crm-types";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import { mapApplicationRow, mapDocumentRow } from "@/lib/crm/mappers";
import { dispatchAndLogCrmEmail, resolveCrmDirectory } from "@/lib/email/crm-mailer";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview", ok: true });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing" },
      { status: 500 }
    );
  }

  const { id } = await context.params;
  const { data: app } = await admin
    .from("applications")
    .select("id, app_ref, partner_id, created_by, status, first_name, last_name")
    .eq("id", id)
    .single();

  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const isOwnerPartner =
    (ctx.partnerId && app.partner_id === ctx.partnerId) ||
    app.created_by === ctx.userId;

  if (ctx.role !== "vendor" || !isOwnerPartner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (app.status !== "Draft") {
    return NextResponse.json(
      { error: "Only saved Draft applications can be deleted." },
      { status: 400 }
    );
  }

  const { data: docs } = await admin
    .from("application_documents")
    .select("storage_key")
    .eq("application_id", id);

  const storageKeys = (docs ?? [])
    .map((d) => String(d.storage_key ?? ""))
    .filter((k) => k && !k.startsWith("vault/") && !k.startsWith(`${app.app_ref}/`));

  const { error: delErr } = await admin.from("applications").delete().eq("id", id);
  if (delErr) {
    return NextResponse.json({ error: delErr.message }, { status: 500 });
  }

  if (storageKeys.length > 0) {
    await admin.storage
      .from("application-docs")
      .remove(storageKeys)
      .catch(() => null);
  }

  await admin.from("audit_logs").insert({
    actor_name: ctx.fullName,
    actor_role: "Vendor",
    action: "Deleted draft application",
    target_type: "Application",
    target_ref: app.app_ref,
    summary: `Deleted draft ${app.app_ref} (${app.first_name} ${app.last_name}).`,
  });

  return NextResponse.json({ ok: true, id });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview" });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing" },
      { status: 500 }
    );
  }

  const { id } = await context.params;
  const { data: app } = await admin
    .from("applications")
    .select("*")
    .eq("id", id)
    .single();

  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const isOwnerPartner =
    (ctx.partnerId && app.partner_id === ctx.partnerId) ||
    app.created_by === ctx.userId;

  if (ctx.role === "vendor" && !isOwnerPartner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (ctx.role === "university" && app.university_id !== ctx.universityId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    action:
      | "update_draft"
      | "resubmit_partner"
      | "update_stage"
      | "toggle_document"
      | "university_decision"
      | "confirm_enrolment";
    draftInput?: CreateApplicationInput;
    extraDocs?: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      storageKey?: string;
      sha256Hash?: string;
      driveFileId?: string | null;
      driveWebUrl?: string | null;
    }>;
    patch?: {
      status?: string;
      workflowStage?: string;
      offerStatus?: string;
      universityNotes?: string;
      referenceLink?: string;
    };
    documentId?: string;
    docPatch?: { verifiedByOps?: boolean; sharedWithUniversity?: boolean };
    decision?:
      | "Conditional Offer"
      | "Unconditional Offer"
      | "More Docs Requested"
      | "Rejected";
    notes?: string;
    conditions?: string;
    offerLetterName?: string;
    offerLetterStorageKey?: string;
  };

  if (body.action === "update_draft" && body.draftInput) {
    if (ctx.role !== "vendor" || !isOwnerPartner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (app.status !== "Draft") {
      return NextResponse.json(
        { error: "Only saved Draft applications can be edited here." },
        { status: 400 }
      );
    }

    const d = body.draftInput;
    const catalogUni =
      PARTNER_UNIVERSITIES.find(
        (u) => u.id === d.universityId || u.name === d.universityName
      ) ?? PARTNER_UNIVERSITIES[0];
    const resolvedUniversityId = d.universityId || catalogUni.id;
    const resolvedUniversityName = d.universityName || catalogUni.name;

    await admin.from("universities").upsert(
      {
        id: resolvedUniversityId,
        name: resolvedUniversityName,
        city: catalogUni.city,
        country: d.destinationCountry || catalogUni.country,
        levels: catalogUni.levels,
        intakes: catalogUni.intakes,
        tuition_range: catalogUni.tuitionRange,
        active: true,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    const nextStatus = d.status === "Draft" ? "Draft" : "Pending Verification";
    const nextStage =
      nextStatus === "Draft" ? "Vendor" : "Super Admin & Operation";

    const { data: updated, error: updateErr } = await admin
      .from("applications")
      .update({
        applying_agent_name: d.applyingAgentName?.trim() || null,
        status: nextStatus,
        workflow_stage: nextStage,
        reference_link: d.referenceLink ?? app.reference_link ?? "",
        first_name: d.firstName,
        last_name: d.lastName,
        passport_number: d.passportNumber,
        date_of_birth: d.dateOfBirth,
        gender: d.gender,
        nationality: d.nationality,
        student_email: d.studentEmail,
        primary_contact_no: d.primaryContactNo,
        secondary_contact_no: d.secondaryContactNo || null,
        permanent_address: d.permanentAddress,
        highest_qualification: d.highestQualification,
        institution_name: d.institutionName,
        field_major: d.fieldMajor,
        year_of_passing: d.yearOfPassing,
        marks_score: d.marksScore,
        english_test_type: d.englishTestType || null,
        english_test_score: d.englishTestScore || null,
        ielts_details: d.ieltsDetails || null,
        academic_notes: d.academicNotes || null,
        university_id: resolvedUniversityId,
        university_name: resolvedUniversityName,
        destination_country: d.destinationCountry || catalogUni.country,
        study_level: d.studyLevel,
        program_name: d.programName,
        target_intake: d.targetIntake,
        special_requests: d.specialRequests || null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr || !updated) {
      return NextResponse.json(
        { error: updateErr?.message || "Failed to update draft" },
        { status: 500 }
      );
    }

    await admin.from("application_documents").delete().eq("application_id", id);
    let docRows: SingleEntryDocument[] = [];
    if (d.documents?.length) {
      const { data: insertedDocs } = await admin
        .from("application_documents")
        .insert(
          d.documents.map((doc) => ({
            application_id: id,
            slot_key: doc.slotKey,
            label: doc.label,
            file_name: doc.fileName,
            size_label: doc.sizeLabel,
            sha256_hash: doc.sha256Hash || "pending-hash",
            storage_key:
              doc.storageKey || `${updated.app_ref}/${doc.slotKey}/${doc.fileName}`,
            drive_file_id: doc.driveFileId ?? null,
            drive_web_url: doc.driveWebUrl ?? null,
            uploaded_by_role: "vendor",
            uploaded_by_user_id: ctx.userId,
            verified_by_ops: false,
            shared_with_university: false,
          }))
        )
        .select("*");
      docRows = (insertedDocs ?? []).map(mapDocumentRow);
    }

    const sideEffects: Promise<unknown>[] = [
      Promise.resolve(
        admin.from("audit_logs").insert({
          actor_name: ctx.fullName,
          actor_role: "Vendor",
          action: nextStatus === "Draft" ? "Updated draft" : "Submitted draft application",
          target_type: "Application",
          target_ref: updated.app_ref,
          summary: `${nextStatus === "Draft" ? "Updated" : "Submitted"} ${updated.app_ref} for ${updated.first_name} ${updated.last_name}.`,
        })
      ),
    ];

    if (nextStatus !== "Draft") {
      const subject = `[${updated.app_ref}] New Student Application: ${updated.first_name} ${updated.last_name}`;
      const text = `${updated.vendor_name} submitted application ${updated.app_ref} for ${updated.first_name} ${updated.last_name} (${updated.university_name} — ${updated.program_name}).`;

      sideEffects.push(
        Promise.resolve(
          admin.from("notifications").insert({
            title: `New Application ${updated.app_ref}`,
            message: `${updated.vendor_name} submitted ${updated.first_name} ${updated.last_name} (${updated.university_name}).`,
            app_ref: updated.app_ref,
            partner_id: updated.partner_id,
            target_roles: ["master_admin", "operation"],
            read_by_roles: [],
            href: "/operation/applications",
          })
        )
      );

      void (async () => {
        try {
          const dir = await resolveCrmDirectory(admin, {
            partnerId: updated.partner_id,
            universityId: resolvedUniversityId,
          });
          await dispatchAndLogCrmEmail(admin, {
            applicationId: updated.id,
            appRef: updated.app_ref,
            fromRole: "Vendor",
            fromEmail: ctx.email,
            toRole: "Central (Super Admin & Operation)",
            to: dir.operationEmails,
            cc: dir.masterEmails,
            subject,
            bodyText: text,
            template: "crm_tracked_message",
          });
        } catch {
          // Non-blocking notification email
        }
      })();
    }

    await Promise.all(sideEffects);

    return NextResponse.json({
      application: mapApplicationRow(updated, docRows, false),
    });
  }

  if (body.action === "resubmit_partner") {
    if (!["vendor", "master_admin"].includes(ctx.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (body.extraDocs?.length) {
      const { error: extraErr } = await admin.from("application_documents").insert(
        body.extraDocs.map((d) => ({
          application_id: id,
          slot_key: d.slotKey,
          label: d.label,
          file_name: d.fileName,
          size_label: d.sizeLabel,
          sha256_hash: d.sha256Hash || "uploaded",
          storage_key: d.storageKey || `${app.app_ref}/${d.fileName}`,
          drive_file_id: d.driveFileId ?? null,
          drive_web_url: d.driveWebUrl ?? null,
          uploaded_by_role: "vendor",
          uploaded_by_user_id: ctx.userId,
        }))
      );
      if (extraErr) {
        return NextResponse.json({ error: extraErr.message }, { status: 500 });
      }
    }
    const { data: updated, error: resubmitErr } = await admin
      .from("applications")
      .update({
        status: "Pending Verification",
        workflow_stage: "Super Admin & Operation",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (resubmitErr || !updated) {
      return NextResponse.json(
        { error: resubmitErr?.message || "Failed to resubmit application" },
        { status: 500 }
      );
    }

    const subject = `[${app.app_ref}] Partner Submitted Update — ${app.first_name} ${app.last_name}`;
    const text = `${app.vendor_name} submitted updated files for ${app.app_ref} to GEA Operations.`;
    void (async () => {
      try {
        const dir = await resolveCrmDirectory(admin, {
          partnerId: app.partner_id,
          universityId: app.university_id,
        });
        await dispatchAndLogCrmEmail(admin, {
          applicationId: id,
          appRef: app.app_ref,
          fromRole: "Vendor",
          fromEmail: ctx.email,
          toRole: "Central (Super Admin & Operation)",
          to: dir.operationEmails,
          cc: dir.masterEmails,
          subject,
          bodyText: text,
          template: "crm_tracked_message",
        });
      } catch {
        // Non-blocking notification email
      }
    })();
    await admin.from("notifications").insert({
      title: `Updated Submission: ${app.app_ref}`,
      message: `${app.vendor_name} submitted ${app.first_name} ${app.last_name} for verification.`,
      app_ref: app.app_ref,
      partner_id: app.partner_id,
      target_roles: ["master_admin", "operation"],
      read_by_roles: [],
      href: "/operation/applications",
    });

    const { data: docs } = await admin
      .from("application_documents")
      .select("*")
      .eq("application_id", id);
    return NextResponse.json({
      application: mapApplicationRow(updated!, (docs ?? []).map(mapDocumentRow)),
    });
  }

  if (body.action === "toggle_document" && body.documentId && body.docPatch) {
    if (!["master_admin", "operation"].includes(ctx.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const updateDoc: Record<string, boolean> = {};
    if (typeof body.docPatch.verifiedByOps === "boolean") {
      updateDoc.verified_by_ops = body.docPatch.verifiedByOps;
    }
    if (typeof body.docPatch.sharedWithUniversity === "boolean") {
      updateDoc.shared_with_university = body.docPatch.sharedWithUniversity;
    }
    const { error: toggleDocErr } = await admin
      .from("application_documents")
      .update(updateDoc)
      .eq("id", body.documentId)
      .eq("application_id", id);
    if (toggleDocErr) {
      return NextResponse.json({ error: toggleDocErr.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "update_stage" && body.patch) {
    if (!["master_admin", "operation"].includes(ctx.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const updatePayload: Record<string, unknown> = {};
    if (body.patch.status) updatePayload.status = body.patch.status;
    if (body.patch.workflowStage) updatePayload.workflow_stage = body.patch.workflowStage;
    if (body.patch.offerStatus) updatePayload.offer_status = body.patch.offerStatus;
    if (body.patch.universityNotes !== undefined) {
      updatePayload.university_notes = body.patch.universityNotes;
    }
    if (body.patch.referenceLink !== undefined) {
      updatePayload.reference_link = body.patch.referenceLink;
    }
    const { error: stageErr } = await admin
      .from("applications")
      .update(updatePayload)
      .eq("id", id);
    if (stageErr) {
      return NextResponse.json({ error: stageErr.message }, { status: 500 });
    }

    if (body.patch.workflowStage === "University") {
      await admin.from("notifications").insert({
        title: `New Verified File: ${app.app_ref}`,
        message: `${app.first_name} ${app.last_name} is ready for admissions review.`,
        app_ref: app.app_ref,
        university_id: app.university_id,
        target_roles: ["university"],
        read_by_roles: [],
        href: "/university/applications",
      });

      void (async () => {
        try {
          const dir = await resolveCrmDirectory(admin, {
            universityId: app.university_id,
          });
          await dispatchAndLogCrmEmail(admin, {
            applicationId: id,
            appRef: app.app_ref,
            fromRole: ctx.role === "operation" ? "Operation" : "Super Admin",
            fromEmail: ctx.email,
            toRole: "University",
            to: dir.universityEmails,
            cc: [...dir.masterEmails, ...dir.operationEmails],
            subject: `[${app.app_ref}] Verified Application Ready — ${app.first_name} ${app.last_name}`,
            bodyText: `GEA Operations verified student file ${app.app_ref} (${app.first_name} ${app.last_name}) and forwarded it to ${app.university_name} (${app.program_name}) for admissions review.`,
            template: "reviewer_assignment_blinded",
          });
        } catch {
          // Non-blocking notification email
        }
      })();
    } else if (body.patch.status === "Resubmit Requested") {
      await admin.from("notifications").insert({
        title: `Fix Requested: ${app.app_ref}`,
        message: `Operations requested corrections for ${app.first_name} ${app.last_name}.`,
        app_ref: app.app_ref,
        partner_id: app.partner_id,
        target_roles: ["vendor"],
        read_by_roles: [],
        href: "/vendor/applications",
      });

      void (async () => {
        try {
          const dir = await resolveCrmDirectory(admin, {
            partnerId: app.partner_id,
          });
          await dispatchAndLogCrmEmail(admin, {
            applicationId: id,
            appRef: app.app_ref,
            fromRole: ctx.role === "operation" ? "Operation" : "Super Admin",
            fromEmail: ctx.email,
            toRole: "Vendor",
            to: dir.vendorEmails,
            cc: [...dir.masterEmails, ...dir.operationEmails],
            subject: `[${app.app_ref}] Action Required — ${app.first_name} ${app.last_name}`,
            bodyText: `${body.patch?.universityNotes || "GEA Operations requested an update on this student application. Please check the Partner Console to revise and resubmit."}`,
            template: "clarification_requested",
          });
        } catch {
          // Non-blocking notification email
        }
      })();
    }

    await admin.from("audit_logs").insert({
      actor_name: ctx.fullName,
      actor_role: ctx.role === "operation" ? "Operation" : "Super Admin",
      action: "Updated Application Stage",
      target_type: "Application",
      target_ref: app.app_ref,
      summary: `Moved ${app.app_ref} to ${body.patch.workflowStage ?? app.workflow_stage}.`,
    });

    return NextResponse.json({ ok: true });
  }

  if (body.action === "university_decision" && body.decision) {
    if (!["university", "master_admin"].includes(ctx.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const isOffer =
      body.decision === "Conditional Offer" ||
      body.decision === "Unconditional Offer";
    const nextStatus = isOffer
      ? "Approved Offers"
      : body.decision === "More Docs Requested"
        ? "Resubmit Requested"
        : "Rejected";
    const nextStage = isOffer
      ? "Offer Received"
      : body.decision === "More Docs Requested"
        ? "Vendor"
        : app.workflow_stage;

    const { error: decErr } = await admin
      .from("applications")
      .update({
        offer_status: body.decision,
        status: nextStatus,
        workflow_stage: nextStage,
        university_notes: body.notes ?? app.university_notes,
        offer_conditions: body.conditions ?? app.offer_conditions,
        offer_letter_name: body.offerLetterName ?? app.offer_letter_name,
        offer_letter_storage_key:
          body.offerLetterStorageKey ?? app.offer_letter_storage_key,
      })
      .eq("id", id);

    if (decErr) {
      return NextResponse.json({ error: decErr.message }, { status: 500 });
    }

    if (isOffer) {
      const { data: existingOfferCom } = await admin
        .from("commission_statements")
        .select("id")
        .eq("application_id", id)
        .maybeSingle();

      if (existingOfferCom) {
        await admin
          .from("commission_statements")
          .update({ stage: "Offer Received" })
          .eq("id", existingOfferCom.id);
      } else {
        const { data: rule } = await admin
          .from("master_courses")
          .select("annual_tuition, gross_commission_percent, partner_share_percent, currency")
          .eq("university_id", app.university_id)
          .ilike("course_name", `%${app.program_name}%`)
          .maybeSingle();

        const tuitionFee = Number(rule?.annual_tuition ?? 1450000);
        const grossPct = Number(rule?.gross_commission_percent ?? 20);
        const partnerSharePercent = Number(rule?.partner_share_percent ?? 75);
        const grossCommission = Math.round((tuitionFee * grossPct) / 100);
        const commissionAmount = Math.round(
          (grossCommission * partnerSharePercent) / 100
        );
        const geaNetMargin = Math.max(0, grossCommission - commissionAmount);

        await admin.from("commission_statements").insert({
          statement_number: "",
          application_id: id,
          app_ref: app.app_ref,
          student_name: `${app.first_name} ${app.last_name}`,
          university_name: app.university_name,
          partner_id: app.partner_id,
          partner_code: app.partner_code,
          vendor_name: app.vendor_name,
          tuition_fee: tuitionFee,
          gross_commission: grossCommission,
          partner_share_percent: partnerSharePercent,
          commission_amount: commissionAmount,
          gea_net_margin: geaNetMargin,
          currency: String(rule?.currency ?? "INR"),
          stage: "Offer Received",
        });
      }
    }

    await admin.from("notifications").insert({
      title: `${body.decision}: ${app.app_ref}`,
      message: `${app.university_name} issued "${body.decision}" for ${app.first_name} ${app.last_name}.`,
      app_ref: app.app_ref,
      partner_id: app.partner_id,
      target_roles: ["master_admin", "operation", "vendor"],
      read_by_roles: [],
      href: "/vendor/applications",
    });

    await admin.from("audit_logs").insert({
      actor_name: ctx.fullName,
      actor_role: "University",
      action: body.decision,
      target_type: "Application",
      target_ref: app.app_ref,
      summary: `${app.university_name} issued "${body.decision}" for ${app.app_ref}.`,
    });

    const decisionNote =
      body.notes?.trim() ||
      body.conditions?.trim() ||
      `${app.university_name} issued "${body.decision}" for ${app.first_name} ${app.last_name}.`;

    void (async () => {
      try {
        const dir = await resolveCrmDirectory(admin, {
          partnerId: app.partner_id,
          universityId: app.university_id,
        });
        await Promise.all([
          dispatchAndLogCrmEmail(admin, {
            applicationId: id,
            appRef: app.app_ref,
            fromRole: "University",
            fromEmail: ctx.email,
            toRole: "Central (Super Admin & Operation)",
            to: dir.operationEmails,
            cc: dir.masterEmails,
            subject: `[${app.app_ref}] University Decision: ${body.decision}`,
            bodyText: decisionNote,
            template: "application_decision_issued",
          }),
          dispatchAndLogCrmEmail(admin, {
            applicationId: id,
            appRef: app.app_ref,
            fromRole: "Super Admin",
            fromEmail: dir.masterEmails[0] || ctx.email,
            toRole: "Vendor",
            to: dir.vendorEmails,
            cc: dir.masterEmails,
            subject: `[${app.app_ref}] Application Decision: ${body.decision}`,
            bodyText: decisionNote,
            template: "application_decision_issued",
          }),
        ]);
      } catch {
        // Non-blocking notification email
      }
    })();

    return NextResponse.json({ ok: true });
  }

  if (body.action === "confirm_enrolment") {
    if (!["university", "master_admin"].includes(ctx.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { error: enrolErr } = await admin
      .from("applications")
      .update({
        enrolled_at: new Date().toISOString(),
        status: "Approved Offers",
        workflow_stage: "Commission Statement",
      })
      .eq("id", id);
    if (enrolErr) {
      return NextResponse.json({ error: enrolErr.message }, { status: 500 });
    }

    // Auto-create commission statement using master_courses rule if none exists yet
    const { data: existingCom } = await admin
      .from("commission_statements")
      .select("id")
      .eq("application_id", id)
      .maybeSingle();

    if (!existingCom) {
      const { data: rule } = await admin
        .from("master_courses")
        .select("annual_tuition, gross_commission_percent, partner_share_percent")
        .eq("university_id", app.university_id)
        .ilike("course_name", `%${app.program_name}%`)
        .maybeSingle();

      const tuitionFee = Number(rule?.annual_tuition ?? 1450000);
      const grossPct = Number(rule?.gross_commission_percent ?? 20);
      const partnerSharePercent = Number(rule?.partner_share_percent ?? 75);
      const grossCommission = Math.round((tuitionFee * grossPct) / 100);
      const commissionAmount = Math.round(
        (grossCommission * partnerSharePercent) / 100
      );
      const geaNetMargin = Math.max(0, grossCommission - commissionAmount);

      await admin.from("commission_statements").insert({
        statement_number: "",
        application_id: id,
        app_ref: app.app_ref,
        student_name: `${app.first_name} ${app.last_name}`,
        university_name: app.university_name,
        partner_id: app.partner_id,
        partner_code: app.partner_code,
        vendor_name: app.vendor_name,
        tuition_fee: tuitionFee,
        gross_commission: grossCommission,
        partner_share_percent: partnerSharePercent,
        commission_amount: commissionAmount,
        gea_net_margin: geaNetMargin,
        currency: "INR",
        stage: "Commission Statement",
      });
    }

    await admin.from("notifications").insert({
      title: `Enrolment Confirmed: ${app.app_ref}`,
      message: `${app.first_name} ${app.last_name} enrolled at ${app.university_name}. Commission statement generated.`,
      app_ref: app.app_ref,
      partner_id: app.partner_id,
      target_roles: ["master_admin", "vendor"],
      read_by_roles: [],
      href: "/admin/commissions",
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
