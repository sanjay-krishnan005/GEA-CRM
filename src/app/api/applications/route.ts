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

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview" }, { status: 200 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || !["vendor", "master_admin"].includes(ctx.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing" },
      { status: 500 }
    );
  }

  const body = (await request.json()) as CreateApplicationInput & {
    partnerId?: string;
    documents: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      storageKey?: string;
      sha256Hash?: string;
      driveFileId?: string | null;
      driveWebUrl?: string | null;
    }>;
  };

  let targetPartnerId =
    ctx.role === "vendor" ? ctx.partnerId : body.partnerId ?? ctx.partnerId;

  let partner:
    | { id: string; partner_code: string; name: string; email: string }
    | null = null;

  if (targetPartnerId) {
    const { data } = await admin
      .from("partners")
      .select("id, partner_code, name, email")
      .eq("id", targetPartnerId)
      .maybeSingle();
    partner = data;
  }

  if (!partner && ctx.email) {
    const { data: byEmail } = await admin
      .from("partners")
      .select("id, partner_code, name, email")
      .ilike("email", ctx.email)
      .maybeSingle();
    partner = byEmail;
  }

  if (!partner && ctx.role === "master_admin") {
    const { data: firstPartner } = await admin
      .from("partners")
      .select("id, partner_code, name, email")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    partner = firstPartner;
  }

  if (!partner && ctx.role === "vendor") {
    const { data: createdPartner } = await admin
      .from("partners")
      .insert({
        partner_code: "",
        name: ctx.organizationName || ctx.fullName || "Partner Agency",
        contact_person: ctx.fullName || "Partner Contact",
        email: ctx.email,
        contact_number_1: "Pending",
        district: "Central",
        city: "City",
        state: "State",
        country: "India",
      })
      .select("id, partner_code, name, email")
      .single();
    if (createdPartner) {
      partner = createdPartner;
      await admin
        .from("profiles")
        .update({ partner_id: createdPartner.id })
        .eq("id", ctx.userId);
    }
  }

  if (!partner) {
    return NextResponse.json(
      { error: "Partner organization is required before submitting applications." },
      { status: 400 }
    );
  }
  targetPartnerId = partner.id;

  const catalogUni =
    PARTNER_UNIVERSITIES.find(
      (u) => u.id === body.universityId || u.name === body.universityName
    ) ?? PARTNER_UNIVERSITIES[0];
  const resolvedUniversityId = body.universityId || catalogUni.id;
  const resolvedUniversityName = body.universityName || catalogUni.name;

  await admin.from("universities").upsert(
    {
      id: resolvedUniversityId,
      name: resolvedUniversityName,
      city: catalogUni.city,
      country: body.destinationCountry || catalogUni.country,
      levels: catalogUni.levels,
      intakes: catalogUni.intakes,
      tuition_range: catalogUni.tuitionRange,
      active: true,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );

  const status = body.status === "Draft" ? "Draft" : "Pending Verification";
  const workflowStage =
    status === "Draft" ? "Vendor" : "Super Admin & Operation";

  const { data: appRow, error: insertErr } = await admin
    .from("applications")
    .insert({
      app_ref: "",
      partner_id: targetPartnerId,
      partner_code: partner.partner_code,
      vendor_name: partner.name,
      applying_agent_name: body.applyingAgentName?.trim() || null,
      status,
      workflow_stage: workflowStage,
      reference_link: body.referenceLink || "",
      offer_status: "Pending",
      first_name: body.firstName,
      last_name: body.lastName,
      passport_number: body.passportNumber,
      date_of_birth: body.dateOfBirth,
      gender: body.gender,
      nationality: body.nationality,
      student_email: body.studentEmail,
      primary_contact_no: body.primaryContactNo,
      secondary_contact_no: body.secondaryContactNo || null,
      permanent_address: body.permanentAddress,
      highest_qualification: body.highestQualification,
      institution_name: body.institutionName,
      field_major: body.fieldMajor,
      year_of_passing: body.yearOfPassing,
      marks_score: body.marksScore,
      english_test_type: body.englishTestType || null,
      english_test_score: body.englishTestScore || null,
      ielts_details: body.ieltsDetails || null,
      academic_notes: body.academicNotes || null,
      university_id: resolvedUniversityId,
      university_name: resolvedUniversityName,
      destination_country: body.destinationCountry || catalogUni.country,
      study_level: body.studyLevel,
      program_name: body.programName,
      target_intake: body.targetIntake,
      special_requests: body.specialRequests || null,
      created_by: ctx.userId,
    })
    .select("*")
    .single();

  if (insertErr || !appRow) {
    return NextResponse.json(
      { error: insertErr?.message || "Failed to save application" },
      { status: 500 }
    );
  }

  let docRows: SingleEntryDocument[] = [];
  if (body.documents?.length) {
    const { data: insertedDocs } = await admin
      .from("application_documents")
      .insert(
        body.documents.map((doc) => ({
          application_id: appRow.id,
          slot_key: doc.slotKey,
          label: doc.label,
          file_name: doc.fileName,
          size_label: doc.sizeLabel,
          sha256_hash: doc.sha256Hash || "pending-hash",
          storage_key:
            doc.storageKey || `${appRow.app_ref}/${doc.slotKey}/${doc.fileName}`,
          drive_file_id: doc.driveFileId ?? null,
          drive_web_url: doc.driveWebUrl ?? null,
          uploaded_by_role: ctx.role === "vendor" ? "vendor" : "master",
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
        actor_role: ctx.role === "vendor" ? "Vendor" : "Super Admin",
        action: status === "Draft" ? "Saved Draft" : "Submitted Application",
        target_type: "Application",
        target_ref: appRow.app_ref,
        summary: `Created ${appRow.app_ref} for ${appRow.first_name} ${appRow.last_name}.`,
      })
    ),
  ];

  if (status !== "Draft") {
    const subject = `[${appRow.app_ref}] New Student Application: ${appRow.first_name} ${appRow.last_name}`;
    const bodyText = `Partner ${partner.name} (${partner.partner_code}) submitted application ${appRow.app_ref} for ${appRow.first_name} ${appRow.last_name} (${appRow.university_name} — ${appRow.program_name}).`;

    sideEffects.push(
      Promise.resolve(
        admin.from("notifications").insert({
          title: `New Application ${appRow.app_ref}`,
          message: `${partner.name} submitted ${appRow.first_name} ${appRow.last_name} (${appRow.university_name}).`,
          app_ref: appRow.app_ref,
          partner_id: partner.id,
          target_roles: ["master_admin", "operation"],
          read_by_roles: [],
          href: "/operation/applications",
        })
      )
    );

    void (async () => {
      try {
        const dir = await resolveCrmDirectory(admin, {
          partnerId: partner.id,
          universityId: resolvedUniversityId,
        });
        await dispatchAndLogCrmEmail(admin, {
          applicationId: appRow.id,
          appRef: appRow.app_ref,
          fromRole: "Vendor",
          fromEmail: partner.email || ctx.email,
          toRole: "Central (Super Admin & Operation)",
          to: dir.operationEmails,
          cc: dir.masterEmails,
          subject,
          bodyText,
          template: "crm_tracked_message",
        });
      } catch {
        // Non-blocking notification email
      }
    })();
  }

  await Promise.all(sideEffects);

  return NextResponse.json({
    application: mapApplicationRow(appRow, docRows, false),
  });
}
