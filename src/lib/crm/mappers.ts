import type {
  AuditTrailEntry,
  CommissionStatementRecord,
  CrmChatMessage,
  CrmChatThread,
  CrmNotification,
  CrmStudentApplication,
  MailTrackEntry,
  MasterCountry,
  MasterCourse,
  MasterUniversity,
  MasterExpenseRecord,
  MasterIncomeRecord,
  OperationFollowUpNote,
  PartnerPayoutRule,
  PartnerRecord,
  SingleEntryDocument,
  StudentInvoiceRecord,
  VendorLoginEntry,
} from "@/features/crm-store/crm-types";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DbRow = Record<string, any>;

export function mapPartnerRow(
  row: DbRow,
  rules: PartnerPayoutRule[] = []
): PartnerRecord {
  const bank = (row.bank_details ?? {}) as DbRow;
  const ag = (row.agreement ?? {}) as DbRow;
  return {
    id: String(row.id),
    partnerCode: String(row.partner_code ?? ""),
    name: String(row.name ?? ""),
    contactPerson: String(row.contact_person ?? ""),
    email: String(row.email ?? ""),
    contactNumber1: String(row.contact_number_1 ?? ""),
    contactNumber2: row.contact_number_2 ?? undefined,
    district: String(row.district ?? ""),
    city: String(row.city ?? ""),
    state: String(row.state ?? ""),
    country: String(row.country ?? ""),
    address: row.address ?? undefined,
    website: row.website ?? undefined,
    bankDetails: {
      bankName: String(bank.bankName ?? ""),
      accountHolder: String(bank.accountHolder ?? ""),
      accountNumber: String(bank.accountNumber ?? ""),
      ifscSwift: String(bank.ifscSwift ?? ""),
      branch: String(bank.branch ?? ""),
    },
    agreement: {
      title: String(ag.title ?? "GEA-SK Partner Agreement"),
      signedDate: String(ag.signedDate ?? ""),
      fileName: String(ag.fileName ?? "Agreement.pdf"),
      referenceLink: String(ag.referenceLink ?? ""),
      status: ag.status === "Pending" ? "Pending" : "Signed",
    },
    payoutSheet: rules,
  };
}

export function mapDocumentRow(row: DbRow): SingleEntryDocument {
  return {
    id: String(row.id),
    slotKey: String(row.slot_key ?? "other"),
    label: String(row.label ?? "Document"),
    fileName: String(row.file_name ?? ""),
    sizeLabel: String(row.size_label ?? ""),
    previewUrl: undefined,
    driveWebUrl: row.drive_web_url ?? undefined,
    sha256Hash: String(row.sha256_hash ?? ""),
    storageKey: String(row.storage_key ?? ""),
    uploadedByRole: (row.uploaded_by_role ?? "vendor") as SingleEntryDocument["uploadedByRole"],
    uploadedAt: String(row.uploaded_at ?? ""),
    verifiedByOps: Boolean(row.verified_by_ops),
    sharedWithUniversity: Boolean(row.shared_with_university),
  };
}

export function mapApplicationRow(
  row: DbRow,
  docs: SingleEntryDocument[],
  anonymizeForUniversity = false
): CrmStudentApplication {
  return {
    id: String(row.id),
    appRef: String(row.app_ref ?? ""),
    partnerId: anonymizeForUniversity ? "redacted" : String(row.partner_id ?? ""),
    partnerCode: anonymizeForUniversity ? "CONFIDENTIAL" : String(row.partner_code ?? ""),
    vendorName: anonymizeForUniversity ? "GEA-SK Verified Partner" : String(row.vendor_name ?? ""),
    applyingAgentName: anonymizeForUniversity ? undefined : (row.applying_agent_name ?? undefined),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
    status: row.status as CrmStudentApplication["status"],
    workflowStage: row.workflow_stage as CrmStudentApplication["workflowStage"],
    referenceLink: anonymizeForUniversity
      ? ""
      : String(row.reference_link ?? ""),
    offerStatus: row.offer_status ?? undefined,
    offerLetterName: row.offer_letter_name ?? undefined,
    offerLetterUrl: row.offer_letter_storage_key
      ? `/api/documents/${row.id}/signed-url?kind=offer&redirect=1`
      : undefined,
    offerConditions: row.offer_conditions ?? undefined,
    enrolledAt: row.enrolled_at ?? undefined,
    universityNotes: row.university_notes ?? undefined,
    firstName: String(row.first_name ?? ""),
    lastName: String(row.last_name ?? ""),
    passportNumber: String(row.passport_number ?? ""),
    dateOfBirth: String(row.date_of_birth ?? ""),
    gender: String(row.gender ?? ""),
    nationality: String(row.nationality ?? ""),
    studentEmail: String(row.student_email ?? ""),
    primaryContactNo: String(row.primary_contact_no ?? ""),
    secondaryContactNo: row.secondary_contact_no ?? undefined,
    permanentAddress: String(row.permanent_address ?? ""),
    highestQualification: String(row.highest_qualification ?? ""),
    institutionName: String(row.institution_name ?? ""),
    fieldMajor: String(row.field_major ?? ""),
    yearOfPassing: String(row.year_of_passing ?? ""),
    marksScore: String(row.marks_score ?? ""),
    englishTestType: row.english_test_type ?? undefined,
    englishTestScore: row.english_test_score ?? undefined,
    ieltsDetails: row.ielts_details ?? undefined,
    academicNotes: row.academic_notes ?? undefined,
    universityId: String(row.university_id ?? ""),
    universityName: String(row.university_name ?? ""),
    destinationCountry: String(row.destination_country ?? ""),
    studyLevel: String(row.study_level ?? ""),
    programName: String(row.program_name ?? ""),
    targetIntake: String(row.target_intake ?? ""),
    specialRequests: row.special_requests ?? undefined,
    documents: docs,
  };
}

export function mapInvoiceRow(row: DbRow): StudentInvoiceRecord {
  return {
    id: String(row.id),
    invoiceNumber: String(row.invoice_number ?? ""),
    invoiceDate: String(row.invoice_date ?? ""),
    applicationId: row.application_id ?? undefined,
    appRef: row.app_ref ?? undefined,
    studentName: row.student_name ?? undefined,
    partnerId: String(row.partner_id ?? ""),
    partnerCode: String(row.partner_code ?? ""),
    vendorName: String(row.vendor_name ?? ""),
    subVendorName: row.sub_vendor_name ?? undefined,
    particular: String(row.particular ?? ""),
    amountInvoiced: Number(row.amount_invoiced ?? 0),
    amountReceivedFromStudent: Number(row.amount_received_from_student ?? 0),
    currency: String(row.currency ?? "INR"),
    paymentStatus: row.payment_status as StudentInvoiceRecord["paymentStatus"],
    invoicePdfName: String(row.invoice_pdf_name ?? ""),
    invoicePdfUrl: row.invoice_pdf_storage_key
      ? `/api/documents/${row.id}/signed-url?kind=invoice&redirect=1`
      : undefined,
    receiptFileName: row.receipt_file_name ?? undefined,
    reconciliationNote: row.reconciliation_note ?? undefined,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
    createdByRole: (row.created_by_role ?? "vendor") as StudentInvoiceRecord["createdByRole"],
  };
}

export function mapCommissionRow(row: DbRow): CommissionStatementRecord {
  return {
    id: String(row.id),
    statementNumber: String(row.statement_number ?? ""),
    applicationId: String(row.application_id ?? ""),
    appRef: String(row.app_ref ?? ""),
    studentName: String(row.student_name ?? ""),
    universityName: String(row.university_name ?? ""),
    partnerId: String(row.partner_id ?? ""),
    partnerCode: String(row.partner_code ?? ""),
    vendorName: String(row.vendor_name ?? ""),
    tuitionFee: Number(row.tuition_fee ?? 0),
    grossCommission: Number(row.gross_commission ?? 0),
    partnerSharePercent: Number(row.partner_share_percent ?? 0),
    commissionAmount: Number(row.commission_amount ?? 0),
    geaNetMargin: Number(row.gea_net_margin ?? 0),
    currency: String(row.currency ?? "INR"),
    stage: row.stage as CommissionStatementRecord["stage"],
    settlementRef: row.settlement_ref ?? undefined,
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapExpenseRow(row: DbRow): MasterExpenseRecord {
  return {
    id: String(row.id),
    date: String(row.date ?? ""),
    particular: String(row.particular ?? ""),
    category: row.category as MasterExpenseRecord["category"],
    amount: Number(row.amount ?? 0),
    currency: String(row.currency ?? "INR"),
    status: row.status as MasterExpenseRecord["status"],
    invoiceRef: row.invoice_ref ?? undefined,
  };
}

export function mapIncomeRow(row: DbRow): MasterIncomeRecord {
  return {
    id: String(row.id),
    date: String(row.date ?? ""),
    particular: String(row.particular ?? ""),
    stream: row.stream as MasterIncomeRecord["stream"],
    amount: Number(row.amount ?? 0),
    currency: String(row.currency ?? "INR"),
    status: row.status as MasterIncomeRecord["status"],
  };
}

export function mapMailLogRow(row: DbRow): MailTrackEntry {
  return {
    id: String(row.id),
    applicationId: row.application_id ?? undefined,
    appRef: row.app_ref ?? undefined,
    fromRole: row.from_role as MailTrackEntry["fromRole"],
    fromEmail: String(row.from_email ?? ""),
    toRole: row.to_role as MailTrackEntry["toRole"],
    toEmail: String(row.to_email ?? ""),
    ccCentral: Boolean(row.cc_central),
    ccEmail: row.cc_email ?? undefined,
    subject: String(row.subject ?? ""),
    bodyPreview: String(row.body_preview ?? ""),
    status: row.status as MailTrackEntry["status"],
    sentAt: String(row.sent_at ?? ""),
    openedAt: row.opened_at ?? undefined,
  };
}

export function mapOperationNoteRow(row: DbRow): OperationFollowUpNote {
  return {
    id: String(row.id),
    applicationId: String(row.application_id ?? ""),
    appRef: String(row.app_ref ?? ""),
    studentName: String(row.student_name ?? ""),
    targetRole: row.target_role as OperationFollowUpNote["targetRole"],
    note: String(row.note ?? ""),
    followUpDate: String(row.follow_up_date ?? ""),
    status: row.status as OperationFollowUpNote["status"],
    createdBy: String(row.created_by ?? ""),
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapChatThreadRow(
  row: DbRow,
  messages: CrmChatMessage[]
): CrmChatThread {
  return {
    id: String(row.id),
    partnerId: row.partner_id ?? undefined,
    recipient: String(row.recipient ?? ""),
    subject: String(row.subject ?? ""),
    channel: (row.channel ?? "CRM + Google Chat") as CrmChatThread["channel"],
    updatedAt: String(row.updated_at ?? ""),
    unread: Boolean(row.unread),
    messages,
  };
}

export function mapChatMessageRow(row: DbRow): CrmChatMessage {
  return {
    id: String(row.id),
    senderName: String(row.sender_name ?? ""),
    senderRole: row.sender_role as CrmChatMessage["senderRole"],
    body: String(row.body ?? ""),
    sentAt: String(row.sent_at ?? ""),
    attachmentName: row.attachment_name ?? undefined,
    gchatSynced: Boolean(row.gchat_synced),
  };
}

export function mapNotificationRow(row: DbRow): CrmNotification {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    message: String(row.message ?? ""),
    appRef: row.app_ref ?? undefined,
    targetRoles: (row.target_roles ?? []) as CrmNotification["targetRoles"],
    readByRoles: (row.read_by_roles ?? []) as CrmNotification["readByRoles"],
    createdAt: String(row.created_at ?? ""),
    href: String(row.href ?? "/"),
  };
}

export function mapAuditLogRow(row: DbRow): AuditTrailEntry {
  return {
    id: String(row.id),
    actorName: String(row.actor_name ?? ""),
    actorRole: row.actor_role as AuditTrailEntry["actorRole"],
    action: String(row.action ?? ""),
    targetType: row.target_type as AuditTrailEntry["targetType"],
    targetRef: String(row.target_ref ?? ""),
    summary: String(row.summary ?? ""),
    timestamp: String(row.created_at ?? ""),
  };
}

export function mapCountryRow(row: DbRow): MasterCountry {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    isoCode: String(row.iso_code ?? ""),
    currency: String(row.currency ?? "EUR"),
    active: Boolean(row.active),
  };
}

export function mapCourseRow(row: DbRow): MasterCourse {
  return {
    id: String(row.id),
    universityId: String(row.university_id ?? ""),
    universityName: String(row.university_name ?? ""),
    country: String(row.country ?? ""),
    studyLevel: String(row.study_level ?? ""),
    courseName: String(row.course_name ?? ""),
    annualTuition: Number(row.annual_tuition ?? 0),
    currency: String(row.currency ?? "INR"),
    grossCommissionPercent: Number(row.gross_commission_percent ?? 0),
    partnerSharePercent: Number(row.partner_share_percent ?? 0),
    active: Boolean(row.active),
  };
}

export function mapLoginHistoryRow(row: DbRow): VendorLoginEntry {
  return {
    id: String(row.id),
    dateLabel: String(row.date_label ?? ""),
    timeAndIp: String(row.time_and_ip ?? ""),
    device: String(row.device ?? ""),
    status: row.status as VendorLoginEntry["status"],
  };
}

export function mapUniversityRow(
  row: DbRow,
  courseRows: DbRow[] = []
): MasterUniversity {
  const id = String(row.id);
  const preset = PARTNER_UNIVERSITIES.find((u) => u.id === id);
  const coursesByLevel: Record<string, string[]> = preset
    ? { ...preset.coursesByLevel }
    : {};

  for (const c of courseRows) {
    if (String(c.university_id ?? "") !== id) continue;
    const lvl = String(c.study_level ?? "").trim();
    const cname = String(c.course_name ?? "").trim();
    if (!lvl || !cname) continue;
    const existing = coursesByLevel[lvl] ?? [];
    if (!existing.includes(cname)) {
      coursesByLevel[lvl] = [...existing, cname];
    }
  }

  return {
    id,
    name: String(row.name ?? ""),
    city: String(row.city ?? ""),
    country: String(row.country ?? ""),
    levels: Array.isArray(row.levels) ? row.levels.map(String) : [],
    intakes: Array.isArray(row.intakes) ? row.intakes.map(String) : [],
    tuitionRange: String(row.tuition_range ?? ""),
    admissionsEmail: row.admissions_email ?? undefined,
    coursesByLevel,
    active: row.active !== false,
  };
}
