"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_AUDIT_TRAIL,
  INITIAL_CHAT_THREADS,
  INITIAL_COMMISSION_STATEMENTS,
  INITIAL_CRM_APPLICATIONS,
  INITIAL_CRM_VENDOR_PROFILE,
  INITIAL_LOGIN_HISTORY,
  INITIAL_MAIL_TRACK,
  INITIAL_MASTER_COUNTRIES,
  INITIAL_MASTER_COURSES,
  INITIAL_MASTER_EXPENSES,
  INITIAL_MASTER_INCOME,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPERATION_NOTES,
  INITIAL_PARTNERS,
  INITIAL_STUDENT_INVOICES,
} from "@/features/crm-store/crm-seed";
import type {
  AuditTrailEntry,
  CommissionStatementRecord,
  CrmChatThread,
  CrmNotification,
  CrmStudentApplication,
  MailTrackEntry,
  MasterCountry,
  MasterCourse,
  MasterExpenseRecord,
  MasterIncomeRecord,
  OperationFollowUpNote,
  PartnerRecord,
  SingleEntryDocument,
  StudentInvoiceRecord,
  VendorLoginEntry,
  VendorPortalProfile,
  WorkflowStage,
} from "@/features/crm-store/crm-types";
import {
  generateGstStudentAppId,
  generatePartnerCode,
  generateSimulatedSha256,
} from "@/features/crm-store/id-generator";

const STORAGE_KEY = "gea_sk_unified_crm_v1";

interface PersistedCrmState {
  partners?: PartnerRecord[];
  vendorProfile?: VendorPortalProfile;
  applications?: CrmStudentApplication[];
  invoices?: StudentInvoiceRecord[];
  commissions?: CommissionStatementRecord[];
  expenses?: MasterExpenseRecord[];
  incomes?: MasterIncomeRecord[];
  mailLogs?: MailTrackEntry[];
  chatThreads?: CrmChatThread[];
  operationNotes?: OperationFollowUpNote[];
  notifications?: CrmNotification[];
  auditLogs?: AuditTrailEntry[];
  countries?: MasterCountry[];
  masterCourses?: MasterCourse[];
}

export interface CreateApplicationInput {
  status: CrmStudentApplication["status"];
  applyingAgentName?: string;
  firstName: string;
  lastName: string;
  passportNumber: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  studentEmail: string;
  primaryContactNo: string;
  secondaryContactNo?: string;
  permanentAddress: string;
  highestQualification: string;
  institutionName: string;
  fieldMajor: string;
  yearOfPassing: string;
  marksScore: string;
  englishTestType?: CrmStudentApplication["englishTestType"];
  englishTestScore?: string;
  ieltsDetails?: CrmStudentApplication["ieltsDetails"];
  academicNotes?: string;
  universityId: string;
  universityName: string;
  destinationCountry: string;
  studyLevel: string;
  programName: string;
  targetIntake: string;
  specialRequests?: string;
  referenceLink?: string;
  documents: Array<{
    slotKey: string;
    label: string;
    fileName: string;
    sizeLabel: string;
    previewUrl?: string;
  }>;
}

interface CrmStoreContextValue {
  partners: PartnerRecord[];
  activePartner: PartnerRecord;
  addPartner: (
    input: Omit<PartnerRecord, "id" | "partnerCode">
  ) => PartnerRecord;
  updatePartner: (partnerId: string, patch: Partial<PartnerRecord>) => void;
  deletePartner: (partnerId: string) => void;
  vendorProfile: VendorPortalProfile;
  updateVendorProfile: (patch: Partial<VendorPortalProfile>) => void;
  applications: CrmStudentApplication[];
  addApplication: (input: CreateApplicationInput) => CrmStudentApplication;
  resubmitPartnerApplication: (
    applicationId: string,
    extraDocs?: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      previewUrl?: string;
    }>
  ) => void;
  updateApplicationStage: (
    applicationId: string,
    patch: Partial<
      Pick<
        CrmStudentApplication,
        "status" | "workflowStage" | "offerStatus" | "universityNotes" | "referenceLink"
      >
    >
  ) => void;
  invoices: StudentInvoiceRecord[];
  addStudentInvoice: (input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    applicationId?: string;
    partnerId?: string;
    subVendorName?: string;
    amountReceivedFromStudent?: number;
    currency?: string;
    receiptFileName?: string;
    createdByRole?: "vendor" | "master";
  }) => StudentInvoiceRecord;
  reconcileInvoice: (
    invoiceId: string,
    patch: {
      paymentStatus: StudentInvoiceRecord["paymentStatus"];
      amountReceivedFromStudent?: number;
      reconciliationNote?: string;
    }
  ) => void;
  commissions: CommissionStatementRecord[];
  updateCommissionStage: (
    commissionId: string,
    stage: CommissionStatementRecord["stage"],
    settlementRef?: string
  ) => void;
  expenses: MasterExpenseRecord[];
  addExpense: (input: Omit<MasterExpenseRecord, "id">) => MasterExpenseRecord;
  updateExpenseStatus: (expenseId: string, status: "Pending" | "Paid") => void;
  deleteExpense: (expenseId: string) => void;
  incomes: MasterIncomeRecord[];
  mailLogs: MailTrackEntry[];
  sendMailWithCopy: (input: {
    applicationId?: string;
    appRef?: string;
    fromRole: MailTrackEntry["fromRole"];
    fromEmail: string;
    toRole: MailTrackEntry["toRole"];
    toEmail: string;
    subject: string;
    bodyPreview: string;
    ccCentral?: boolean;
  }) => MailTrackEntry;
  chatThreads: CrmChatThread[];
  startChatThread: (input: {
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
    senderName?: string;
    senderRole?: "vendor" | "admin" | "operation" | "university";
    linkToGchat?: boolean;
  }) => CrmChatThread;
  replyChatThread: (
    threadId: string,
    body: string,
    sender?: {
      senderName: string;
      senderRole: "vendor" | "admin" | "operation" | "university";
    }
  ) => void;
  markThreadRead: (threadId: string) => void;
  operationNotes: OperationFollowUpNote[];
  addOperationNote: (input: {
    applicationId: string;
    targetRole: OperationFollowUpNote["targetRole"];
    note: string;
    followUpDate: string;
  }) => OperationFollowUpNote | null;
  toggleOperationNoteStatus: (noteId: string) => void;
  deleteOperationNote: (noteId: string) => void;
  updateDocumentVerification: (
    applicationId: string,
    documentId: string,
    patch: { verifiedByOps?: boolean; sharedWithUniversity?: boolean }
  ) => void;
  issueUniversityDecision: (input: {
    applicationId: string;
    decision:
      | "Conditional Offer"
      | "Unconditional Offer"
      | "More Docs Requested"
      | "Rejected";
    notes?: string;
    conditions?: string;
    offerLetterName?: string;
    offerLetterUrl?: string;
  }) => void;
  confirmStudentEnrolment: (applicationId: string) => void;
  loginHistory: VendorLoginEntry[];
  notifications: CrmNotification[];
  markNotificationRead: (
    notificationId: string,
    role: CrmNotification["targetRoles"][number]
  ) => void;
  markAllNotificationsRead: (
    role: CrmNotification["targetRoles"][number]
  ) => void;
  auditLogs: AuditTrailEntry[];
  countries: MasterCountry[];
  addCountry: (input: Omit<MasterCountry, "id">) => MasterCountry;
  toggleCountryActive: (countryId: string) => void;
  deleteCountry: (countryId: string) => void;
  masterCourses: MasterCourse[];
  addMasterCourse: (input: Omit<MasterCourse, "id">) => MasterCourse;
  deleteMasterCourse: (courseId: string) => void;
}

const CrmStoreContext = createContext<CrmStoreContextValue | null>(null);

export function CrmStoreProvider({ children }: { children: React.ReactNode }) {
  const [partners, setPartners] = useState<PartnerRecord[]>(INITIAL_PARTNERS);
  const [vendorProfile, setVendorProfile] = useState<VendorPortalProfile>(
    INITIAL_CRM_VENDOR_PROFILE
  );
  const [applications, setApplications] = useState<CrmStudentApplication[]>(
    INITIAL_CRM_APPLICATIONS
  );
  const [invoices, setInvoices] = useState<StudentInvoiceRecord[]>(
    INITIAL_STUDENT_INVOICES
  );
  const [commissions, setCommissions] = useState<CommissionStatementRecord[]>(
    INITIAL_COMMISSION_STATEMENTS
  );
  const [expenses, setExpenses] = useState<MasterExpenseRecord[]>(
    INITIAL_MASTER_EXPENSES
  );
  const [incomes] = useState<MasterIncomeRecord[]>(INITIAL_MASTER_INCOME);
  const [mailLogs, setMailLogs] = useState<MailTrackEntry[]>(INITIAL_MAIL_TRACK);
  const [chatThreads, setChatThreads] = useState<CrmChatThread[]>(
    INITIAL_CHAT_THREADS
  );
  const [operationNotes, setOperationNotes] = useState<OperationFollowUpNote[]>(
    INITIAL_OPERATION_NOTES
  );
  const [notifications, setNotifications] = useState<CrmNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditTrailEntry[]>(
    INITIAL_AUDIT_TRAIL
  );
  const [countries, setCountries] = useState<MasterCountry[]>(
    INITIAL_MASTER_COUNTRIES
  );
  const [masterCourses, setMasterCourses] = useState<MasterCourse[]>(
    INITIAL_MASTER_COURSES
  );
  const [loginHistory] = useState<VendorLoginEntry[]>(INITIAL_LOGIN_HISTORY);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as PersistedCrmState;
        if (Array.isArray(parsed.partners) && parsed.partners.length > 0) {
          setPartners(parsed.partners);
        }
        if (parsed.vendorProfile) setVendorProfile(parsed.vendorProfile);
        if (Array.isArray(parsed.applications) && parsed.applications.length > 0) {
          setApplications(parsed.applications);
        }
        if (Array.isArray(parsed.invoices) && parsed.invoices.length > 0) {
          setInvoices(
            parsed.invoices.map((inv) => ({
              ...inv,
              invoiceDate:
                inv.invoiceDate ||
                (typeof inv.createdAt === "string"
                  ? inv.createdAt.slice(0, 10)
                  : "2026-12-17"),
              invoicePdfName:
                inv.invoicePdfName ||
                inv.receiptFileName ||
                `${inv.invoiceNumber}.pdf`,
            }))
          );
        }
        if (Array.isArray(parsed.commissions) && parsed.commissions.length > 0) {
          setCommissions(
            parsed.commissions.map((c) => {
              const partnerSharePercent = c.partnerSharePercent ?? 75;
              const grossCommission =
                c.grossCommission ??
                Math.round(
                  (c.commissionAmount || 0) /
                    Math.max(0.01, partnerSharePercent / 100)
                );
              const geaNetMargin =
                c.geaNetMargin ??
                Math.max(0, grossCommission - (c.commissionAmount || 0));
              return {
                ...c,
                grossCommission,
                partnerSharePercent,
                geaNetMargin,
              };
            })
          );
        }
        if (Array.isArray(parsed.expenses) && parsed.expenses.length > 0) {
          setExpenses(parsed.expenses);
        }
        if (Array.isArray(parsed.mailLogs) && parsed.mailLogs.length > 0) {
          setMailLogs(parsed.mailLogs);
        }
        if (Array.isArray(parsed.chatThreads) && parsed.chatThreads.length > 0) {
          setChatThreads(parsed.chatThreads);
        }
        if (Array.isArray(parsed.operationNotes) && parsed.operationNotes.length > 0) {
          setOperationNotes(parsed.operationNotes);
        }
        if (Array.isArray(parsed.notifications) && parsed.notifications.length > 0) {
          setNotifications(parsed.notifications);
        }
        if (Array.isArray(parsed.auditLogs) && parsed.auditLogs.length > 0) {
          setAuditLogs(parsed.auditLogs);
        }
        if (Array.isArray(parsed.countries) && parsed.countries.length > 0) {
          setCountries(parsed.countries);
        }
        if (Array.isArray(parsed.masterCourses) && parsed.masterCourses.length > 0) {
          setMasterCourses(parsed.masterCourses);
        }
      } catch {
        // Ignore storage errors cleanly
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  function persist(patch: PersistedCrmState) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const current = raw ? (JSON.parse(raw) as PersistedCrmState) : {};
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...current, ...patch })
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }

  function emitNotification(
    input: Omit<CrmNotification, "id" | "readByRoles" | "createdAt">
  ) {
    const entry: CrmNotification = {
      ...input,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      readByRoles: [],
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      persist({ notifications: next });
      return next;
    });
  }

  function logAudit(input: Omit<AuditTrailEntry, "id" | "timestamp">) {
    const entry: AuditTrailEntry = {
      ...input,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => {
      const next = [entry, ...prev].slice(0, 100);
      persist({ auditLogs: next });
      return next;
    });
  }

  function markNotificationRead(
    notificationId: string,
    role: CrmNotification["targetRoles"][number]
  ) {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.id === notificationId && !n.readByRoles.includes(role)
          ? { ...n, readByRoles: [...n.readByRoles, role] }
          : n
      );
      persist({ notifications: next });
      return next;
    });
  }

  function markAllNotificationsRead(
    role: CrmNotification["targetRoles"][number]
  ) {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.targetRoles.includes(role) && !n.readByRoles.includes(role)
          ? { ...n, readByRoles: [...n.readByRoles, role] }
          : n
      );
      persist({ notifications: next });
      return next;
    });
  }

  function addCountry(input: Omit<MasterCountry, "id">): MasterCountry {
    const created: MasterCountry = { ...input, id: `ctry-${Date.now()}` };
    setCountries((prev) => {
      const next = [...prev, created];
      persist({ countries: next });
      return next;
    });
    logAudit({
      actorName: "Bhavesh Patel",
      actorRole: "Super Admin",
      action: "Added destination country",
      targetType: "MasterData",
      targetRef: created.isoCode,
      summary: `Enabled ${created.name} (${created.currency}) in Master Data`,
    });
    return created;
  }

  function addMasterCourse(input: Omit<MasterCourse, "id">): MasterCourse {
    const created: MasterCourse = { ...input, id: `mcrs-${Date.now()}` };
    setMasterCourses((prev) => {
      const next = [created, ...prev];
      persist({ masterCourses: next });
      return next;
    });
    logAudit({
      actorName: "Bhavesh Patel",
      actorRole: "Super Admin",
      action: "Added course & commission rule",
      targetType: "MasterData",
      targetRef: created.courseName,
      summary: `${created.universityName}: ${created.grossCommissionPercent}% gross / ${created.partnerSharePercent}% partner share`,
    });
    return created;
  }

  function toggleCountryActive(countryId: string) {
    setCountries((prev) => {
      const next = prev.map((c) =>
        c.id === countryId ? { ...c, active: !c.active } : c
      );
      persist({ countries: next });
      return next;
    });
  }

  function deleteCountry(countryId: string) {
    setCountries((prev) => {
      const next = prev.filter((c) => c.id !== countryId);
      persist({ countries: next });
      return next;
    });
  }

  function deleteMasterCourse(courseId: string) {
    setMasterCourses((prev) => {
      const next = prev.filter((c) => c.id !== courseId);
      persist({ masterCourses: next });
      return next;
    });
  }

  const activePartner =
    partners.find((p) => p.partnerCode === vendorProfile.partnerCode) ??
    partners[0];

  function addPartner(
    input: Omit<PartnerRecord, "id" | "partnerCode">
  ): PartnerRecord {
    const partnerCode = generatePartnerCode(input.country, partners.length + 1);
    const created: PartnerRecord = {
      ...input,
      id: `partner-${Date.now()}`,
      partnerCode,
    };
    setPartners((prev) => {
      const next = [created, ...prev];
      persist({ partners: next });
      return next;
    });
    logAudit({
      actorName: "Bhavesh Patel",
      actorRole: "Super Admin",
      action: "Created education partner",
      targetType: "Partner",
      targetRef: partnerCode,
      summary: `Onboarded ${created.name} (${created.city}, ${created.country})`,
    });
    emitNotification({
      title: `New Partner Registered — ${partnerCode}`,
      message: `${created.name} (${created.country}) added to partner directory.`,
      targetRoles: ["master_admin"],
      href: "/admin/vendors",
    });
    return created;
  }

  function updatePartner(partnerId: string, patch: Partial<PartnerRecord>) {
    const existing = partners.find((p) => p.id === partnerId);
    setPartners((prev) => {
      const next = prev.map((p) => (p.id === partnerId ? { ...p, ...patch } : p));
      persist({ partners: next });
      return next;
    });
    if (existing) {
      logAudit({
        actorName: "Bhavesh Patel",
        actorRole: "Super Admin",
        action: "Updated partner profile",
        targetType: "Partner",
        targetRef: existing.partnerCode,
        summary: `Updated details for ${patch.name ?? existing.name}`,
      });
    }
  }

  function deletePartner(partnerId: string) {
    const existing = partners.find((p) => p.id === partnerId);
    setPartners((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== partnerId);
      persist({ partners: next });
      return next;
    });
    if (existing) {
      logAudit({
        actorName: "Bhavesh Patel",
        actorRole: "Super Admin",
        action: "Removed education partner",
        targetType: "Partner",
        targetRef: existing.partnerCode,
        summary: `Deleted partner ${existing.name} (${existing.partnerCode})`,
      });
    }
  }

  function updateVendorProfile(patch: Partial<VendorPortalProfile>) {
    setVendorProfile((prev) => {
      const next = { ...prev, ...patch };
      persist({ vendorProfile: next });
      return next;
    });
  }

  function addApplication(input: CreateApplicationInput): CrmStudentApplication {
    const partnerCode = activePartner.partnerCode;
    const appRef = generateGstStudentAppId({
      partnerCode,
      destinationCountry: input.destinationCountry || "Global",
      sequence: applications.length + 1,
    });
    const nowIso = new Date().toISOString();

    const singleEntryDocs: SingleEntryDocument[] = input.documents.map((doc, i) => ({
      id: `doc-${Date.now()}-${i}`,
      slotKey: doc.slotKey,
      label: doc.label,
      fileName: doc.fileName,
      sizeLabel: doc.sizeLabel,
      previewUrl: doc.previewUrl,
      sha256Hash: generateSimulatedSha256(doc.fileName, doc.sizeLabel),
      storageKey: `vault/${appRef}/${doc.slotKey}_${doc.fileName}`,
      uploadedByRole: "vendor",
      uploadedAt: nowIso,
      verifiedByOps: false,
      sharedWithUniversity: false,
    }));

    const initialStage: WorkflowStage =
      input.status === "Draft" ? "Vendor" : "Super Admin & Operation";

    const created: CrmStudentApplication = {
      id: `app-${Date.now()}`,
      appRef,
      partnerId: activePartner.id,
      partnerCode,
      vendorName: vendorProfile.vendorName,
      applyingAgentName: input.applyingAgentName?.trim() || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: input.status,
      workflowStage: initialStage,
      referenceLink:
        input.referenceLink?.trim() ||
        `https://drive.google.com/drive/folders/${appRef.toLowerCase()}`,
      offerStatus: "Pending",
      firstName: input.firstName,
      lastName: input.lastName,
      passportNumber: input.passportNumber,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      nationality: input.nationality,
      studentEmail: input.studentEmail,
      primaryContactNo: input.primaryContactNo,
      secondaryContactNo: input.secondaryContactNo,
      permanentAddress: input.permanentAddress,
      highestQualification: input.highestQualification,
      institutionName: input.institutionName,
      fieldMajor: input.fieldMajor,
      yearOfPassing: input.yearOfPassing,
      marksScore: input.marksScore,
      englishTestType: input.englishTestType,
      englishTestScore: input.englishTestScore,
      ieltsDetails: input.ieltsDetails,
      academicNotes: input.academicNotes,
      universityId: input.universityId,
      universityName: input.universityName,
      destinationCountry: input.destinationCountry,
      studyLevel: input.studyLevel,
      programName: input.programName,
      targetIntake: input.targetIntake,
      specialRequests: input.specialRequests,
      documents: singleEntryDocs,
    };

    setApplications((prev) => {
      const next = [created, ...prev];
      persist({ applications: next });
      return next;
    });

    logAudit({
      actorName: vendorProfile.fullName,
      actorRole: "Vendor",
      action:
        input.status === "Draft"
          ? "Saved application draft"
          : "Submitted student application",
      targetType: "Application",
      targetRef: created.appRef,
      summary: `${created.firstName} ${created.lastName} · ${created.universityName} (${created.programName})`,
    });

    if (input.status !== "Draft") {
      const autoMail: MailTrackEntry = {
        id: `mail-${Date.now()}`,
        applicationId: created.id,
        appRef: created.appRef,
        fromRole: "Vendor",
        fromEmail: vendorProfile.vendorEmail,
        toRole: "Central (Super Admin & Operation)",
        toEmail: "operations@gea-sk.com",
        ccCentral: true,
        ccEmail: "central-audit@gea-sk.com",
        subject: `[${created.appRef}] Application Submitted — ${created.firstName} ${created.lastName}`,
        bodyPreview: `Submitted for ${created.universityName} (${created.programName}). ${singleEntryDocs.length} single-entry document(s) attached.`,
        status: "Delivered",
        sentAt: "Just now",
      };
      setMailLogs((prev) => {
        const next = [autoMail, ...prev];
        persist({ mailLogs: next });
        return next;
      });
      emitNotification({
        title: `New Application ${created.appRef}`,
        message: `${created.firstName} ${created.lastName} submitted for ${created.universityName}. Ready for verification.`,
        appRef: created.appRef,
        targetRoles: ["master_admin", "operation", "university"],
        href: "/operation/applications",
      });
    }

    return created;
  }

  function updateApplicationStage(
    applicationId: string,
    patch: Partial<
      Pick<
        CrmStudentApplication,
        "status" | "workflowStage" | "offerStatus" | "universityNotes" | "referenceLink"
      >
    >
  ) {
    const targetApp = applications.find((a) => a.id === applicationId);
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? { ...app, ...patch, updatedAt: new Date().toISOString() }
          : app
      );
      persist({ applications: next });
      return next;
    });
    if (targetApp) {
      const nextStageLabel = patch.workflowStage ?? targetApp.workflowStage;
      const nextStatusLabel = patch.status ?? targetApp.status;
      logAudit({
        actorName: "Kavya Menon",
        actorRole: "Operation",
        action: "Updated application stage",
        targetType: "Application",
        targetRef: targetApp.appRef,
        summary: `Stage -> ${nextStageLabel} (${nextStatusLabel})`,
      });
      emitNotification({
        title: `${targetApp.appRef} Moved to ${nextStageLabel}`,
        message: `${targetApp.firstName} ${targetApp.lastName} status updated to ${nextStatusLabel}.`,
        appRef: targetApp.appRef,
        targetRoles: ["master_admin", "vendor", "operation", "university"],
        href: "/vendor/applications",
      });
    }
  }

  function resubmitPartnerApplication(
    applicationId: string,
    extraDocs: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      previewUrl?: string;
    }> = []
  ) {
    const targetApp = applications.find((a) => a.id === applicationId);
    if (!targetApp) return;

    const nowIso = new Date().toISOString();
    const addedDocs: SingleEntryDocument[] = extraDocs.map((doc, i) => ({
      id: `doc-${Date.now()}-${i}`,
      slotKey: doc.slotKey,
      label: doc.label,
      fileName: doc.fileName,
      sizeLabel: doc.sizeLabel,
      previewUrl: doc.previewUrl,
      sha256Hash: generateSimulatedSha256(doc.fileName, doc.sizeLabel),
      storageKey: `vault/${targetApp.appRef}/${doc.slotKey}_${doc.fileName}`,
      uploadedByRole: "vendor",
      uploadedAt: nowIso,
      verifiedByOps: false,
      sharedWithUniversity: false,
    }));

    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              status: "Pending Verification" as const,
              workflowStage: "Super Admin & Operation" as const,
              documents: [...app.documents, ...addedDocs],
              updatedAt: nowIso,
            }
          : app
      );
      persist({ applications: next });
      return next;
    });

    logAudit({
      actorName: vendorProfile.fullName,
      actorRole: "Vendor",
      action: targetApp.status === "Draft" ? "Submitted draft application" : "Resubmitted corrected application",
      targetType: "Application",
      targetRef: targetApp.appRef,
      summary: `${targetApp.firstName} ${targetApp.lastName} (${addedDocs.length} new file(s))`,
    });

    emitNotification({
      title: `Updated Application — ${targetApp.appRef}`,
      message: `${targetApp.vendorName} submitted updates for ${targetApp.firstName} ${targetApp.lastName}.`,
      appRef: targetApp.appRef,
      targetRoles: ["master_admin", "operation"],
      href: "/operation/applications",
    });

    sendMailWithCopy({
      applicationId: targetApp.id,
      appRef: targetApp.appRef,
      fromRole: "Vendor",
      fromEmail: vendorProfile.vendorEmail,
      toRole: "Central (Super Admin & Operation)",
      toEmail: "operations@gea-sk.com",
      subject: `[${targetApp.appRef}] Partner Submitted Update — ${targetApp.firstName} ${targetApp.lastName}`,
      bodyPreview: `${targetApp.vendorName} submitted the application for Operations verification.`,
      ccCentral: true,
    });
  }

  function addStudentInvoice(input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    applicationId?: string;
    partnerId?: string;
    subVendorName?: string;
    amountReceivedFromStudent?: number;
    currency?: string;
    receiptFileName?: string;
    createdByRole?: "vendor" | "master";
  }): StudentInvoiceRecord {
    const app = input.applicationId
      ? applications.find((a) => a.id === input.applicationId)
      : undefined;
    const chosenPartner = input.partnerId
      ? partners.find((pt) => pt.id === input.partnerId)
      : app
        ? partners.find((pt) => pt.id === app.partnerId)
        : undefined;

    const seq = String(invoices.length + 1).padStart(4, "0");
    const nowIso = new Date().toISOString();
    const received = input.amountReceivedFromStudent ?? 0;
    const created: StudentInvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-26-${seq}`,
      invoiceDate: input.invoiceDate,
      applicationId: app?.id,
      appRef: app?.appRef,
      studentName: app ? `${app.firstName} ${app.lastName}` : undefined,
      partnerId: chosenPartner?.id ?? app?.partnerId ?? activePartner.id,
      partnerCode: chosenPartner?.partnerCode ?? app?.partnerCode ?? activePartner.partnerCode,
      vendorName: chosenPartner?.name ?? app?.vendorName ?? vendorProfile.vendorName,
      subVendorName: input.subVendorName?.trim() || undefined,
      particular: input.particular,
      amountInvoiced: input.amountInvoiced,
      amountReceivedFromStudent: received,
      currency: input.currency ?? "INR",
      paymentStatus:
        received >= input.amountInvoiced
          ? "Pending Reconciliation"
          : "Partially Paid",
      invoicePdfName: input.invoicePdfName,
      invoicePdfUrl: input.invoicePdfUrl,
      receiptFileName: input.receiptFileName,
      createdAt: nowIso,
      updatedAt: nowIso,
      createdByRole: input.createdByRole ?? "vendor",
    };

    setInvoices((prev) => {
      const next = [created, ...prev];
      persist({ invoices: next });
      return next;
    });
    logAudit({
      actorName:
        created.createdByRole === "master"
          ? "Bhavesh Patel"
          : vendorProfile.fullName,
      actorRole: created.createdByRole === "master" ? "Super Admin" : "Vendor",
      action: "Uploaded PDF invoice",
      targetType: "Invoice",
      targetRef: created.invoiceNumber,
      summary: `${created.particular} (${created.currency} ${created.amountInvoiced.toLocaleString("en-IN")})`,
    });
    emitNotification({
      title: `Invoice Added — ${created.invoiceNumber}`,
      message: `${created.particular} · ₹${created.amountInvoiced.toLocaleString("en-IN")} (${created.paymentStatus}).`,
      appRef: created.appRef,
      targetRoles: ["master_admin", "vendor"],
      href: "/admin/payments",
    });
    return created;
  }

  function reconcileInvoice(
    invoiceId: string,
    patch: {
      paymentStatus: StudentInvoiceRecord["paymentStatus"];
      amountReceivedFromStudent?: number;
      reconciliationNote?: string;
    }
  ) {
    const existing = invoices.find((i) => i.id === invoiceId);
    setInvoices((prev) => {
      const next = prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, ...patch, updatedAt: new Date().toISOString() }
          : inv
      );
      persist({ invoices: next });
      return next;
    });
    if (existing) {
      logAudit({
        actorName: "Bhavesh Patel",
        actorRole: "Super Admin",
        action: "Reconciled invoice payment",
        targetType: "Invoice",
        targetRef: existing.invoiceNumber,
        summary: `Marked ${patch.paymentStatus}${patch.reconciliationNote ? ` (${patch.reconciliationNote})` : ""}`,
      });
      emitNotification({
        title: `Invoice ${existing.invoiceNumber} ${patch.paymentStatus}`,
        message: `${existing.particular} has been marked ${patch.paymentStatus} by Central Finance.`,
        appRef: existing.appRef,
        targetRoles: ["vendor", "master_admin"],
        href: "/vendor/payments",
      });
    }
  }

  function updateCommissionStage(
    commissionId: string,
    stage: CommissionStatementRecord["stage"],
    settlementRef?: string
  ) {
    const existing = commissions.find((c) => c.id === commissionId);
    setCommissions((prev) => {
      const next = prev.map((c) =>
        c.id === commissionId
          ? {
              ...c,
              stage,
              settlementRef: settlementRef ?? c.settlementRef,
              updatedAt: new Date().toISOString(),
            }
          : c
      );
      persist({ commissions: next });
      return next;
    });
    if (existing) {
      logAudit({
        actorName: "Bhavesh Patel",
        actorRole: "Super Admin",
        action: "Updated commission stage",
        targetType: "Commission",
        targetRef: existing.statementNumber,
        summary: `Stage -> ${stage}${settlementRef ? ` (Ref: ${settlementRef})` : ""}`,
      });
      emitNotification({
        title: `Commission ${existing.statementNumber}: ${stage}`,
        message: `${existing.studentName} (${existing.universityName}) partner payout stage updated to ${stage}.`,
        appRef: existing.appRef,
        targetRoles: ["vendor", "master_admin"],
        href: "/vendor/commission",
      });
    }
  }

  function addExpense(
    input: Omit<MasterExpenseRecord, "id">
  ): MasterExpenseRecord {
    const created: MasterExpenseRecord = { ...input, id: `exp-${Date.now()}` };
    setExpenses((prev) => {
      const next = [created, ...prev];
      persist({ expenses: next });
      return next;
    });
    logAudit({
      actorName: "Bhavesh Patel",
      actorRole: "Super Admin",
      action: "Recorded expense",
      targetType: "MasterData",
      targetRef: created.category,
      summary: `${created.particular} (${created.currency} ${created.amount.toLocaleString("en-IN")})`,
    });
    return created;
  }

  function updateExpenseStatus(expenseId: string, status: "Pending" | "Paid") {
    const existing = expenses.find((e) => e.id === expenseId);
    setExpenses((prev) => {
      const next = prev.map((e) => (e.id === expenseId ? { ...e, status } : e));
      persist({ expenses: next });
      return next;
    });
    if (existing) {
      logAudit({
        actorName: "Bhavesh Patel",
        actorRole: "Super Admin",
        action: `Marked expense ${status}`,
        targetType: "MasterData",
        targetRef: existing.category,
        summary: `${existing.particular} marked ${status}`,
      });
    }
  }

  function deleteExpense(expenseId: string) {
    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== expenseId);
      persist({ expenses: next });
      return next;
    });
  }

  function sendMailWithCopy(input: {
    applicationId?: string;
    appRef?: string;
    fromRole: MailTrackEntry["fromRole"];
    fromEmail: string;
    toRole: MailTrackEntry["toRole"];
    toEmail: string;
    subject: string;
    bodyPreview: string;
    ccCentral?: boolean;
  }): MailTrackEntry {
    const ccCentral = input.ccCentral ?? true;
    const entry: MailTrackEntry = {
      id: `mail-${Date.now()}`,
      applicationId: input.applicationId,
      appRef: input.appRef,
      fromRole: input.fromRole,
      fromEmail: input.fromEmail,
      toRole: input.toRole,
      toEmail: input.toEmail,
      ccCentral,
      ccEmail: ccCentral ? "central-audit@gea-sk.com" : undefined,
      subject: input.subject,
      bodyPreview: input.bodyPreview,
      status: "Delivered",
      sentAt: "Just now",
    };
    setMailLogs((prev) => {
      const next = [entry, ...prev];
      persist({ mailLogs: next });
      return next;
    });
    return entry;
  }

  function startChatThread(input: {
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
    senderName?: string;
    senderRole?: "vendor" | "admin" | "operation" | "university";
    linkToGchat?: boolean;
  }): CrmChatThread {
    const nowLabel = "Just now";
    const thread: CrmChatThread = {
      id: `conv-${Date.now()}`,
      partnerId: activePartner.id,
      recipient: input.recipient,
      subject: input.subject,
      channel: input.linkToGchat ? "CRM + Google Chat" : "Internal CRM",
      updatedAt: nowLabel,
      unread: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: input.senderName ?? vendorProfile.vendorName,
          senderRole: input.senderRole ?? "vendor",
          body: input.message,
          sentAt: nowLabel,
          attachmentName: input.attachmentName,
          gchatSynced: input.linkToGchat ?? true,
        },
      ],
    };
    setChatThreads((prev) => {
      const next = [thread, ...prev];
      persist({ chatThreads: next });
      return next;
    });
    return thread;
  }

  function replyChatThread(
    threadId: string,
    body: string,
    sender?: {
      senderName: string;
      senderRole: "vendor" | "admin" | "operation" | "university";
    }
  ) {
    if (!body.trim()) return;
    setChatThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: "Just now",
              unread: false,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderName: sender?.senderName ?? vendorProfile.vendorName,
                  senderRole: sender?.senderRole ?? "vendor",
                  body: body.trim(),
                  sentAt: "Just now",
                  gchatSynced: t.channel === "CRM + Google Chat",
                },
              ],
            }
          : t
      );
      persist({ chatThreads: next });
      return next;
    });
  }

  function markThreadRead(threadId: string) {
    setChatThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId ? { ...t, unread: false } : t
      );
      persist({ chatThreads: next });
      return next;
    });
  }

  function addOperationNote(input: {
    applicationId: string;
    targetRole: OperationFollowUpNote["targetRole"];
    note: string;
    followUpDate: string;
  }): OperationFollowUpNote | null {
    const app = applications.find((a) => a.id === input.applicationId);
    if (!app || !input.note.trim()) return null;

    const created: OperationFollowUpNote = {
      id: `note-${Date.now()}`,
      applicationId: app.id,
      appRef: app.appRef,
      studentName: `${app.firstName} ${app.lastName}`,
      targetRole: input.targetRole,
      note: input.note.trim(),
      followUpDate: input.followUpDate,
      status: "Open",
      createdBy: "Kavya Menon (Operation)",
      createdAt: new Date().toISOString(),
    };
    setOperationNotes((prev) => {
      const next = [created, ...prev];
      persist({ operationNotes: next });
      return next;
    });
    logAudit({
      actorName: "Kavya Menon",
      actorRole: "Operation",
      action: "Added follow-up note",
      targetType: "Application",
      targetRef: app.appRef,
      summary: `For ${input.targetRole}: ${input.note.trim()}`,
    });
    return created;
  }

  function toggleOperationNoteStatus(noteId: string) {
    setOperationNotes((prev) => {
      const next = prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              status: n.status === "Open" ? ("Done" as const) : ("Open" as const),
            }
          : n
      );
      persist({ operationNotes: next });
      return next;
    });
  }

  function deleteOperationNote(noteId: string) {
    setOperationNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      persist({ operationNotes: next });
      return next;
    });
  }

  function updateDocumentVerification(
    applicationId: string,
    documentId: string,
    patch: { verifiedByOps?: boolean; sharedWithUniversity?: boolean }
  ) {
    const targetApp = applications.find((a) => a.id === applicationId);
    const targetDoc = targetApp?.documents.find((d) => d.id === documentId);
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              updatedAt: new Date().toISOString(),
              documents: app.documents.map((d) =>
                d.id === documentId ? { ...d, ...patch } : d
              ),
            }
          : app
      );
      persist({ applications: next });
      return next;
    });
    if (targetApp && targetDoc) {
      logAudit({
        actorName: "Kavya Menon",
        actorRole: "Operation",
        action: "Updated document check",
        targetType: "Document",
        targetRef: targetApp.appRef,
        summary: `${targetDoc.label}: verified=${String(patch.verifiedByOps ?? targetDoc.verifiedByOps)}, shared=${String(patch.sharedWithUniversity ?? targetDoc.sharedWithUniversity)}`,
      });
    }
  }

  function issueUniversityDecision(input: {
    applicationId: string;
    decision:
      | "Conditional Offer"
      | "Unconditional Offer"
      | "More Docs Requested"
      | "Rejected";
    notes?: string;
    conditions?: string;
    offerLetterName?: string;
    offerLetterUrl?: string;
  }) {
    const targetApp = applications.find((a) => a.id === input.applicationId);
    if (!targetApp) return;

    const isOffer =
      input.decision === "Conditional Offer" ||
      input.decision === "Unconditional Offer";
    const nextStatus: CrmStudentApplication["status"] = isOffer
      ? "Approved Offers"
      : input.decision === "More Docs Requested"
        ? "Resubmit Requested"
        : "Rejected";
    const nextStage: WorkflowStage = isOffer
      ? "Offer Received"
      : input.decision === "More Docs Requested"
        ? "Super Admin & Operation"
        : "University";

    const offerFileName = isOffer
      ? input.offerLetterName?.trim() ||
        `${targetApp.appRef}_${input.decision.replace(/\s+/g, "_")}.pdf`
      : targetApp.offerLetterName;

    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === input.applicationId
          ? {
              ...app,
              status: nextStatus,
              workflowStage: nextStage,
              offerStatus: input.decision,
              universityNotes: input.notes?.trim() || app.universityNotes,
              offerConditions: input.conditions?.trim() || app.offerConditions,
              offerLetterName: offerFileName,
              offerLetterUrl: input.offerLetterUrl ?? app.offerLetterUrl,
              updatedAt: new Date().toISOString(),
            }
          : app
      );
      persist({ applications: next });
      return next;
    });

    if (isOffer) {
      const matchedCourse =
        masterCourses.find(
          (mc) =>
            mc.universityName.toLowerCase() ===
              targetApp.universityName.toLowerCase() &&
            mc.courseName.toLowerCase() === targetApp.programName.toLowerCase()
        ) ??
        masterCourses.find(
          (mc) =>
            mc.universityName.toLowerCase() ===
            targetApp.universityName.toLowerCase()
        );
      const tuitionFee = matchedCourse?.annualTuition ?? 1450000;
      const grossPct = matchedCourse?.grossCommissionPercent ?? 20;
      const partnerSharePercent = matchedCourse?.partnerSharePercent ?? 75;
      const grossCommission = Math.round((tuitionFee * grossPct) / 100);
      const commissionAmount = Math.round(
        (grossCommission * partnerSharePercent) / 100
      );
      const geaNetMargin = Math.max(0, grossCommission - commissionAmount);

      setCommissions((prev) => {
        const exists = prev.some((c) => c.applicationId === targetApp.id);
        const next = exists
          ? prev.map((c) =>
              c.applicationId === targetApp.id
                ? {
                    ...c,
                    stage: "Offer Received" as const,
                    updatedAt: new Date().toISOString(),
                  }
                : c
            )
          : [
              {
                id: `com-${Date.now()}`,
                statementNumber: `COM-26-${String(prev.length + 1).padStart(4, "0")}`,
                applicationId: targetApp.id,
                appRef: targetApp.appRef,
                studentName: `${targetApp.firstName} ${targetApp.lastName}`,
                universityName: targetApp.universityName,
                partnerId: targetApp.partnerId,
                partnerCode: targetApp.partnerCode,
                vendorName: targetApp.vendorName,
                tuitionFee,
                grossCommission,
                partnerSharePercent,
                commissionAmount,
                geaNetMargin,
                currency: matchedCourse?.currency ?? "INR",
                stage: "Offer Received" as const,
                updatedAt: new Date().toISOString(),
              },
              ...prev,
            ];
        persist({ commissions: next });
        return next;
      });
    }

    logAudit({
      actorName: "Dr. Henrik Lindholm",
      actorRole: "University",
      action: `Issued ${input.decision}`,
      targetType: "Application",
      targetRef: targetApp.appRef,
      summary: `${targetApp.firstName} ${targetApp.lastName} · ${targetApp.universityName}`,
    });

    emitNotification({
      title: `${input.decision} — ${targetApp.appRef}`,
      message: `${targetApp.universityName} issued "${input.decision}" for ${targetApp.firstName} ${targetApp.lastName}.`,
      appRef: targetApp.appRef,
      targetRoles: ["vendor", "master_admin", "operation"],
      href: isOffer ? "/vendor/commission" : "/vendor/applications",
    });

    sendMailWithCopy({
      applicationId: targetApp.id,
      appRef: targetApp.appRef,
      fromRole: "University",
      fromEmail: "admissions@kth.se",
      toRole: "Central (Super Admin & Operation)",
      toEmail: "operations@gea-sk.com",
      subject: `[${targetApp.appRef}] University Decision: ${input.decision}`,
      bodyPreview:
        input.notes?.trim() ||
        input.conditions?.trim() ||
        `${targetApp.universityName} issued "${input.decision}" for ${targetApp.firstName} ${targetApp.lastName}.`,
      ccCentral: true,
    });
  }

  function confirmStudentEnrolment(applicationId: string) {
    const targetApp = applications.find((a) => a.id === applicationId);
    if (!targetApp) return;

    const nowIso = new Date().toISOString();
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              enrolledAt: nowIso,
              workflowStage: "Commission Statement" as const,
              updatedAt: nowIso,
            }
          : app
      );
      persist({ applications: next });
      return next;
    });

    setCommissions((prev) => {
      const next = prev.map((c) =>
        c.applicationId === applicationId
          ? {
              ...c,
              stage: "Commission Statement" as const,
              updatedAt: nowIso,
            }
          : c
      );
      persist({ commissions: next });
      return next;
    });

    logAudit({
      actorName: "Dr. Henrik Lindholm",
      actorRole: "University",
      action: "Confirmed student enrolment",
      targetType: "Application",
      targetRef: targetApp.appRef,
      summary: `${targetApp.firstName} ${targetApp.lastName} enrolled -> Commission Statement generated`,
    });

    emitNotification({
      title: `Enrolment Confirmed — ${targetApp.appRef}`,
      message: `${targetApp.firstName} ${targetApp.lastName} enrolled at ${targetApp.universityName}. Commission statement is ready.`,
      appRef: targetApp.appRef,
      targetRoles: ["vendor", "master_admin", "operation"],
      href: "/admin/commissions",
    });
  }

  return (
    <CrmStoreContext.Provider
      value={{
        partners,
        activePartner,
        addPartner,
        updatePartner,
        deletePartner,
        vendorProfile,
        updateVendorProfile,
        applications,
        addApplication,
        resubmitPartnerApplication,
        updateApplicationStage,
        invoices,
        addStudentInvoice,
        reconcileInvoice,
        commissions,
        updateCommissionStage,
        expenses,
        addExpense,
        updateExpenseStatus,
        deleteExpense,
        incomes,
        mailLogs,
        sendMailWithCopy,
        chatThreads,
        startChatThread,
        replyChatThread,
        markThreadRead,
        operationNotes,
        addOperationNote,
        toggleOperationNoteStatus,
        deleteOperationNote,
        updateDocumentVerification,
        issueUniversityDecision,
        confirmStudentEnrolment,
        loginHistory,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        auditLogs,
        countries,
        addCountry,
        toggleCountryActive,
        deleteCountry,
        masterCourses,
        addMasterCourse,
        deleteMasterCourse,
      }}
    >
      {children}
    </CrmStoreContext.Provider>
  );
}

export function useCrmStore() {
  const ctx = useContext(CrmStoreContext);
  if (!ctx) {
    throw new Error("useCrmStore must be used inside CrmStoreProvider");
  }
  return ctx;
}
