"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  INITIAL_CHAT_THREADS,
  INITIAL_COMMISSION_STATEMENTS,
  INITIAL_CRM_APPLICATIONS,
  INITIAL_CRM_VENDOR_PROFILE,
  INITIAL_LOGIN_HISTORY,
  INITIAL_MAIL_TRACK,
  INITIAL_MASTER_EXPENSES,
  INITIAL_MASTER_INCOME,
  INITIAL_OPERATION_NOTES,
  INITIAL_PARTNERS,
  INITIAL_STUDENT_INVOICES,
} from "@/features/crm-store/crm-seed";
import type {
  CommissionStatementRecord,
  CrmChatThread,
  CrmStudentApplication,
  MailTrackEntry,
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
}

export interface CreateApplicationInput {
  status: CrmStudentApplication["status"];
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
  vendorProfile: VendorPortalProfile;
  updateVendorProfile: (patch: Partial<VendorPortalProfile>) => void;
  applications: CrmStudentApplication[];
  addApplication: (input: CreateApplicationInput) => CrmStudentApplication;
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
          setCommissions(parsed.commissions);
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
    return created;
  }

  function updatePartner(partnerId: string, patch: Partial<PartnerRecord>) {
    setPartners((prev) => {
      const next = prev.map((p) => (p.id === partnerId ? { ...p, ...patch } : p));
      persist({ partners: next });
      return next;
    });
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
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? { ...app, ...patch, updatedAt: new Date().toISOString() }
          : app
      );
      persist({ applications: next });
      return next;
    });
  }

  function addStudentInvoice(input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    applicationId?: string;
    amountReceivedFromStudent?: number;
    currency?: string;
    receiptFileName?: string;
    createdByRole?: "vendor" | "master";
  }): StudentInvoiceRecord {
    const app = input.applicationId
      ? applications.find((a) => a.id === input.applicationId)
      : undefined;

    const seq = String(invoices.length + 1).padStart(4, "0");
    const nowIso = new Date().toISOString();
    const received = input.amountReceivedFromStudent ?? input.amountInvoiced;
    const created: StudentInvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-26-${seq}`,
      invoiceDate: input.invoiceDate,
      applicationId: app?.id,
      appRef: app?.appRef,
      studentName: app ? `${app.firstName} ${app.lastName}` : undefined,
      partnerId: app?.partnerId ?? activePartner.id,
      partnerCode: app?.partnerCode ?? activePartner.partnerCode,
      vendorName: app?.vendorName ?? vendorProfile.vendorName,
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
    setInvoices((prev) => {
      const next = prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, ...patch, updatedAt: new Date().toISOString() }
          : inv
      );
      persist({ invoices: next });
      return next;
    });
  }

  function updateCommissionStage(
    commissionId: string,
    stage: CommissionStatementRecord["stage"],
    settlementRef?: string
  ) {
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
    return created;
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

  function updateDocumentVerification(
    applicationId: string,
    documentId: string,
    patch: { verifiedByOps?: boolean; sharedWithUniversity?: boolean }
  ) {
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
      setCommissions((prev) => {
        const exists = prev.some(
          (c) => c.applicationId === targetApp.id
        );
        const next = exists
          ? prev.map((c) =>
              c.applicationId === targetApp.id
                ? { ...c, stage: "Offer Received" as const, updatedAt: new Date().toISOString() }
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
                tuitionFee: 1450000,
                commissionAmount: 217500,
                currency: "INR",
                stage: "Offer Received" as const,
                updatedAt: new Date().toISOString(),
              },
              ...prev,
            ];
        persist({ commissions: next });
        return next;
      });
    }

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
  }

  return (
    <CrmStoreContext.Provider
      value={{
        partners,
        activePartner,
        addPartner,
        updatePartner,
        vendorProfile,
        updateVendorProfile,
        applications,
        addApplication,
        updateApplicationStage,
        invoices,
        addStudentInvoice,
        reconcileInvoice,
        commissions,
        updateCommissionStage,
        expenses,
        addExpense,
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
        updateDocumentVerification,
        issueUniversityDecision,
        confirmStudentEnrolment,
        loginHistory,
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
