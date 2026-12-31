"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useRoleContext } from "@/features/authentication/role-context";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  INITIAL_AUDIT_TRAIL,
  PARTNER_UNIVERSITIES,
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
  MasterUniversity,
  MasterExpenseRecord,
  MasterIncomeRecord,
  OperationFollowUpNote,
  PartnerRecord,
  StudentAppStatus,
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
    storageKey?: string;
    sha256Hash?: string;
    driveFileId?: string | null;
    driveWebUrl?: string | null;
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
  updateVendorProfile: (
    patch: Partial<VendorPortalProfile> & { logoStorageKey?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  applications: CrmStudentApplication[];
  isStoreLoading: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  addApplication: (input: CreateApplicationInput) => CrmStudentApplication;
  submitApplicationAsync: (
    input: CreateApplicationInput
  ) => Promise<{ ok: boolean; application?: CrmStudentApplication; error?: string }>;
  updateDraftApplicationAsync: (
    applicationId: string,
    input: CreateApplicationInput
  ) => Promise<{ ok: boolean; application?: CrmStudentApplication; error?: string }>;
  deleteDraftApplicationAsync: (
    applicationId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  refreshChatThreads: () => Promise<void>;
  resubmitPartnerApplication: (
    applicationId: string,
    extraDocs?: Array<{
      slotKey: string;
      label: string;
      fileName: string;
      sizeLabel: string;
      previewUrl?: string;
      storageKey?: string;
      sha256Hash?: string;
      driveFileId?: string | null;
      driveWebUrl?: string | null;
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
    invoicePdfStorageKey?: string;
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
  deleteInvoice: (invoiceId: string) => void;
  commissions: CommissionStatementRecord[];
  updateCommissionStage: (
    commissionId: string,
    stage: CommissionStatementRecord["stage"],
    settlementRef?: string
  ) => void;
  expenses: MasterExpenseRecord[];
  addExpense: (input: Omit<MasterExpenseRecord, "id">) => MasterExpenseRecord;
  updateExpense: (
    expenseId: string,
    patch: Partial<Omit<MasterExpenseRecord, "id">>
  ) => void;
  updateExpenseStatus: (expenseId: string, status: "Pending" | "Paid") => void;
  deleteExpense: (expenseId: string) => void;
  incomes: MasterIncomeRecord[];
  addIncome: (input: Omit<MasterIncomeRecord, "id">) => MasterIncomeRecord;
  updateIncomeStatus: (incomeId: string, status: "Received" | "Pending") => void;
  deleteIncome: (incomeId: string) => void;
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
    partnerId?: string;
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
    offerLetterStorageKey?: string;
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
  universities: MasterUniversity[];
  addUniversity: (
    input: Omit<MasterUniversity, "id" | "coursesByLevel">
  ) => Promise<{ ok: boolean; university?: MasterUniversity; error?: string }>;
  toggleUniversityActive: (universityId: string) => void;
  deleteUniversity: (
    universityId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  masterCourses: MasterCourse[];
  addMasterCourse: (input: Omit<MasterCourse, "id">) => MasterCourse;
  deleteMasterCourse: (courseId: string) => void;
}

const CrmStoreContext = createContext<CrmStoreContextValue | null>(null);

const EMPTY_LIVE_VENDOR_PROFILE: VendorPortalProfile = {
  fullName: "",
  email: "",
  roleLabel: "Partner Agent",
  timezone: "IST (Asia/Kolkata)",
  avatarInitials: "GE",
  partnerCode: "",
  vendorName: "",
  contactPerson: "",
  contactNumber1: "",
  contactNumber2: "",
  vendorEmail: "",
  website: "",
  address: "",
  district: "",
  city: "",
  stateProvince: "",
  country: "",
};

export function CrmStoreProvider({ children }: { children: React.ReactNode }) {
  const {
    isLiveAuth,
    isAuthLoading,
    partnerId: authPartnerId,
    activeUser,
    refreshAuth,
  } = useRoleContext();
  const pathname = usePathname() || "";
  const liveMode = isSupabaseConfigured();
  const [isStoreLoading, setIsStoreLoading] = useState<boolean>(liveMode);
  const [syncError, setSyncError] = useState<string | null>(null);
  const clearSyncError = useCallback(() => setSyncError(null), []);
  const bootstrapInFlightRef = React.useRef<Promise<void> | null>(null);
  const hasBootstrappedRef = React.useRef<boolean>(false);
  const [partners, setPartners] = useState<PartnerRecord[]>(() =>
    liveMode ? [] : INITIAL_PARTNERS
  );
  const [vendorProfile, setVendorProfile] = useState<VendorPortalProfile>(() =>
    liveMode ? EMPTY_LIVE_VENDOR_PROFILE : INITIAL_CRM_VENDOR_PROFILE
  );
  const [applications, setApplications] = useState<CrmStudentApplication[]>(() =>
    liveMode ? [] : INITIAL_CRM_APPLICATIONS
  );
  const [invoices, setInvoices] = useState<StudentInvoiceRecord[]>(() =>
    liveMode ? [] : INITIAL_STUDENT_INVOICES
  );
  const [commissions, setCommissions] = useState<CommissionStatementRecord[]>(() =>
    liveMode ? [] : INITIAL_COMMISSION_STATEMENTS
  );
  const [expenses, setExpenses] = useState<MasterExpenseRecord[]>(() =>
    liveMode ? [] : INITIAL_MASTER_EXPENSES
  );
  const [incomes, setIncomes] = useState<MasterIncomeRecord[]>(() =>
    liveMode ? [] : INITIAL_MASTER_INCOME
  );
  const [mailLogs, setMailLogs] = useState<MailTrackEntry[]>(() =>
    liveMode ? [] : INITIAL_MAIL_TRACK
  );
  const [chatThreads, setChatThreads] = useState<CrmChatThread[]>(() =>
    liveMode ? [] : INITIAL_CHAT_THREADS
  );
  const [operationNotes, setOperationNotes] = useState<OperationFollowUpNote[]>(() =>
    liveMode ? [] : INITIAL_OPERATION_NOTES
  );
  const [notifications, setNotifications] = useState<CrmNotification[]>(() =>
    liveMode ? [] : INITIAL_NOTIFICATIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditTrailEntry[]>(() =>
    liveMode ? [] : INITIAL_AUDIT_TRAIL
  );
  const [countries, setCountries] = useState<MasterCountry[]>(() =>
    liveMode ? [] : INITIAL_MASTER_COUNTRIES
  );
  const [universities, setUniversities] = useState<MasterUniversity[]>(() =>
    liveMode
      ? []
      : PARTNER_UNIVERSITIES.map((u) => ({
          id: u.id,
          name: u.name,
          city: u.city,
          country: u.country,
          levels: u.levels,
          intakes: u.intakes,
          tuitionRange: u.tuitionRange,
          coursesByLevel: u.coursesByLevel,
          active: true,
        }))
  );
  const [masterCourses, setMasterCourses] = useState<MasterCourse[]>(() =>
    liveMode ? [] : INITIAL_MASTER_COURSES
  );
  const [loginHistory, setLoginHistory] = useState<VendorLoginEntry[]>(() =>
    liveMode ? [] : INITIAL_LOGIN_HISTORY
  );

  const refreshBootstrap = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    if (bootstrapInFlightRef.current) return bootstrapInFlightRef.current;

    const req = (async () => {
      try {
        const res = await fetch("/api/crm/bootstrap", { cache: "no-store" });
        if (!res.ok) {
          if (res.status !== 401) {
            const errJson = (await res.json().catch(() => ({}))) as { error?: string };
            setSyncError(errJson?.error || "Unable to refresh CRM data from server.");
          }
          return;
        }
        const data = await res.json();
        if (data?.mode !== "live") return;
        hasBootstrappedRef.current = true;
        setSyncError(null);
        if (Array.isArray(data.partners)) setPartners(data.partners);
        if (data.vendorProfile) setVendorProfile(data.vendorProfile);
        if (Array.isArray(data.applications)) setApplications(data.applications);
        if (Array.isArray(data.invoices)) setInvoices(data.invoices);
        if (Array.isArray(data.commissions)) setCommissions(data.commissions);
        if (Array.isArray(data.expenses)) setExpenses(data.expenses);
        if (Array.isArray(data.incomes)) setIncomes(data.incomes);
        if (Array.isArray(data.operationNotes)) setOperationNotes(data.operationNotes);
        if (Array.isArray(data.mailLogs)) setMailLogs(data.mailLogs);
        if (Array.isArray(data.chatThreads)) setChatThreads(data.chatThreads);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
        if (Array.isArray(data.countries)) setCountries(data.countries);
        if (Array.isArray(data.universities)) setUniversities(data.universities);
        if (Array.isArray(data.masterCourses)) setMasterCourses(data.masterCourses);
        if (Array.isArray(data.loginHistory)) setLoginHistory(data.loginHistory);
      } catch {
        // Retain state on transient network hiccup
      } finally {
        bootstrapInFlightRef.current = null;
        setIsStoreLoading(false);
      }
    })();

    bootstrapInFlightRef.current = req;
    return req;
  }, []);

  const refreshChatThreads = useCallback(async () => {
    if (!isSupabaseConfigured() || !isLiveAuth) return;
    try {
      const res = await fetch("/api/crm/bootstrap?scope=chat", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.mode === "live" && Array.isArray(data.chatThreads)) {
        setChatThreads(data.chatThreads);
      }
    } catch {
      // Ignore transient network hiccup
    }
  }, [isLiveAuth]);

  const syncBackend = useCallback(
    async (
      url: string,
      method: "POST" | "PATCH" | "DELETE",
      payload?: unknown
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ): Promise<{ ok: boolean; data?: any; error?: string }> => {
      if (!isSupabaseConfigured() || !isLiveAuth) {
        return { ok: true, data: { mode: "preview" } };
      }
      try {
        const res = await fetch(url, {
          method,
          headers: payload !== undefined ? { "Content-Type": "application/json" } : undefined,
          body: payload !== undefined ? JSON.stringify(payload) : undefined,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            error: typeof json?.error === "string" ? json.error : "Request failed",
          };
        }
        return { ok: true, data: json };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Network error",
        };
      }
    },
    [isLiveAuth]
  );

  useEffect(() => {
    if (isSupabaseConfigured()) {
      const isPublicAuthPage =
        pathname.startsWith("/login") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/set-password");

      if (!isLiveAuth && !isAuthLoading) {
        const resetTimer = window.setTimeout(() => {
          if (hasBootstrappedRef.current) {
            hasBootstrappedRef.current = false;
            setApplications([]);
            setPartners([]);
            setNotifications([]);
          }
          setIsStoreLoading(false);
        }, 0);
        return () => window.clearTimeout(resetTimer);
      }

      if (isLiveAuth && !isPublicAuthPage && !hasBootstrappedRef.current) {
        const timer = window.setTimeout(() => {
          setIsStoreLoading(true);
          void refreshBootstrap();
        }, 0);
        return () => window.clearTimeout(timer);
      }
      return;
    }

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
        if (Array.isArray(parsed.incomes) && parsed.incomes.length > 0) {
          setIncomes(parsed.incomes);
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
  }, [pathname, isLiveAuth, isAuthLoading, refreshBootstrap]);

  useEffect(() => {
    if (!isSupabaseConfigured() || !isLiveAuth) return;
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const channel = client
      .channel("crm-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "applications" },
        () => void refreshBootstrap()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        () => void refreshBootstrap()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_threads" },
        () => void refreshChatThreads()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_messages" },
        () => void refreshChatThreads()
      )
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, [isLiveAuth, refreshBootstrap, refreshChatThreads]);

  function persist(patch: PersistedCrmState) {
    if (isSupabaseConfigured()) return;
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
    void syncBackend("/api/crm/mutate", "POST", {
      type: "mark_notification_read",
      payload: { notificationId, role },
    });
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
    void syncBackend("/api/crm/mutate", "POST", {
      type: "mark_all_notifications_read",
      payload: { role },
    });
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
    const tempId = `ctry-${Date.now()}`;
    const created: MasterCountry = { ...input, id: tempId };
    setCountries((prev) => {
      const next = [...prev, created];
      persist({ countries: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", { type: "add_country", payload: input }).then(
      (res) => {
        if (!res.ok) {
          setCountries((prev) => prev.filter((c) => c.id !== tempId));
          setSyncError(res.error || "Could not add destination country.");
        } else if (res.data?.country) {
          setCountries((prev) =>
            prev.map((c) => (c.id === tempId ? res.data.country : c))
          );
        }
      }
    );
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
      actorRole: "Super Admin",
      action: "Added destination country",
      targetType: "MasterData",
      targetRef: created.isoCode,
      summary: `Enabled ${created.name} (${created.currency}) in Master Data`,
    });
    return created;
  }

  async function addUniversity(
    input: Omit<MasterUniversity, "id" | "coursesByLevel">
  ): Promise<{ ok: boolean; university?: MasterUniversity; error?: string }> {
    const tempId = `uni-${Date.now()}`;
    const optimistic: MasterUniversity = {
      ...input,
      id: tempId,
      coursesByLevel: {},
    };

    if (!isSupabaseConfigured() || !isLiveAuth) {
      setUniversities((prev) => [...prev, optimistic]);
      return { ok: true, university: optimistic };
    }

    const res = await syncBackend("/api/crm/mutate", "POST", {
      type: "add_university",
      payload: input,
    });
    if (!res.ok || !res.data?.university) {
      setSyncError(res.error || "Could not add university.");
      return {
        ok: false,
        error: res.error || "Could not add university.",
      };
    }
    const saved = res.data.university as MasterUniversity;
    setUniversities((prev) => [...prev, saved]);
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
      actorRole: "Super Admin",
      action: "Added partner university",
      targetType: "MasterData",
      targetRef: saved.id,
      summary: `Added ${saved.name} (${saved.city}, ${saved.country})`,
    });
    return { ok: true, university: saved };
  }

  function toggleUniversityActive(universityId: string) {
    const target = universities.find((u) => u.id === universityId);
    if (!target) return;
    const prevActive = target.active;
    setUniversities((prev) =>
      prev.map((u) => (u.id === universityId ? { ...u, active: !prevActive } : u))
    );
    void syncBackend("/api/crm/mutate", "POST", {
      type: "toggle_university",
      payload: { universityId, active: !prevActive },
    }).then((res) => {
      if (!res.ok) {
        setUniversities((prev) =>
          prev.map((u) => (u.id === universityId ? { ...u, active: prevActive } : u))
        );
        setSyncError(res.error || "Could not update university status.");
      }
    });
  }

  async function deleteUniversity(
    universityId: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured() || !isLiveAuth) {
      setUniversities((prev) => prev.filter((u) => u.id !== universityId));
      return { ok: true };
    }
    const res = await syncBackend("/api/crm/mutate", "POST", {
      type: "delete_university",
      payload: { universityId },
    });
    if (!res.ok) {
      setSyncError(res.error || "Could not remove university.");
      return { ok: false, error: res.error || "Could not remove university." };
    }
    setUniversities((prev) => prev.filter((u) => u.id !== universityId));
    return { ok: true };
  }

  function addMasterCourse(input: Omit<MasterCourse, "id">): MasterCourse {
    const tempId = `mcrs-${Date.now()}`;
    const prevUniversities = universities;
    const created: MasterCourse = { ...input, id: tempId };
    setMasterCourses((prev) => {
      const next = [created, ...prev];
      persist({ masterCourses: next });
      return next;
    });
    // Also surface new course in the university's course picker immediately
    setUniversities((prev) =>
      prev.map((u) => {
        if (u.id !== input.universityId) return u;
        const levelList = u.coursesByLevel[input.studyLevel] ?? [];
        const levels = u.levels.includes(input.studyLevel)
          ? u.levels
          : [...u.levels, input.studyLevel];
        return {
          ...u,
          levels,
          coursesByLevel: {
            ...u.coursesByLevel,
            [input.studyLevel]: levelList.includes(input.courseName)
              ? levelList
              : [...levelList, input.courseName],
          },
        };
      })
    );
    void syncBackend("/api/crm/mutate", "POST", {
      type: "add_course",
      payload: input,
    }).then((res) => {
      if (!res.ok) {
        setMasterCourses((prev) => prev.filter((c) => c.id !== tempId));
        setUniversities(prevUniversities);
        setSyncError(res.error || "Could not save course commission rule.");
      } else if (res.data?.course) {
        setMasterCourses((prev) =>
          prev.map((c) => (c.id === tempId ? res.data.course : c))
        );
      }
    });
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
      actorRole: "Super Admin",
      action: "Added course & commission rule",
      targetType: "MasterData",
      targetRef: created.courseName,
      summary: `${created.universityName}: ${created.grossCommissionPercent}% gross / ${created.partnerSharePercent}% partner share`,
    });
    return created;
  }

  function toggleCountryActive(countryId: string) {
    const target = countries.find((c) => c.id === countryId);
    if (!target) return;
    const prevActive = target.active;
    setCountries((prev) => {
      const next = prev.map((c) =>
        c.id === countryId ? { ...c, active: !prevActive } : c
      );
      persist({ countries: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "toggle_country",
      payload: { countryId, active: !prevActive },
    }).then((res) => {
      if (!res.ok) {
        setCountries((prev) =>
          prev.map((c) => (c.id === countryId ? { ...c, active: prevActive } : c))
        );
        setSyncError(res.error || "Could not update country status.");
      }
    });
  }

  function deleteCountry(countryId: string) {
    const prevCountries = countries;
    setCountries((prev) => {
      const next = prev.filter((c) => c.id !== countryId);
      persist({ countries: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_country",
      payload: { countryId },
    }).then((res) => {
      if (!res.ok) {
        setCountries(prevCountries);
        setSyncError(res.error || "Could not remove country.");
      }
    });
  }

  function deleteMasterCourse(courseId: string) {
    const prevCourses = masterCourses;
    setMasterCourses((prev) => {
      const next = prev.filter((c) => c.id !== courseId);
      persist({ masterCourses: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_course",
      payload: { courseId },
    }).then((res) => {
      if (!res.ok) {
        setMasterCourses(prevCourses);
        setSyncError(res.error || "Could not delete course rule.");
      }
    });
  }

  const activePartner: PartnerRecord =
    (authPartnerId ? partners.find((p) => p.id === authPartnerId) : undefined) ??
    partners.find((p) => p.partnerCode === vendorProfile.partnerCode) ??
    partners[0] ??
    (isSupabaseConfigured()
      ? {
          id: authPartnerId ?? "",
          partnerCode: vendorProfile.partnerCode || "PENDING",
          name:
            vendorProfile.vendorName ||
            activeUser.organizationName ||
            activeUser.fullName,
          contactPerson: activeUser.fullName,
          email: activeUser.email,
          contactNumber1: "",
          district: "",
          city: "",
          state: "",
          country: "India",
          bankDetails: {
            bankName: "",
            accountHolder: "",
            accountNumber: "",
            ifscSwift: "",
            branch: "",
          },
          agreement: {
            title: "GEA-SK Partner Agreement",
            signedDate: "",
            fileName: "",
            referenceLink: "",
            status: "Pending",
          },
          payoutSheet: [],
        }
      : INITIAL_PARTNERS[0]);

  function addPartner(
    input: Omit<PartnerRecord, "id" | "partnerCode">
  ): PartnerRecord {
    const tempId = `partner-${Date.now()}`;
    const partnerCode = generatePartnerCode(input.country, partners.length + 1);
    const created: PartnerRecord = {
      ...input,
      id: tempId,
      partnerCode,
    };
    setPartners((prev) => {
      const next = [created, ...prev];
      persist({ partners: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "add_partner",
      payload: input,
    }).then((res) => {
      if (!res.ok) {
        setPartners((prev) => prev.filter((item) => item.id !== tempId));
        setSyncError(res.error || "Could not create education partner.");
      } else if (res.data?.partner) {
        setPartners((prev) =>
          prev.map((item) => (item.id === tempId ? res.data.partner : item))
        );
      }
    });
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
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
    const prevPartners = partners;
    setPartners((prev) => {
      const next = prev.map((p) => (p.id === partnerId ? { ...p, ...patch } : p));
      persist({ partners: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "update_partner",
      payload: { partnerId, patch },
    }).then((res) => {
      if (!res.ok) {
        setPartners(prevPartners);
        setSyncError(res.error || "Could not update partner profile.");
      } else if (res.data?.partner) {
        setPartners((prev) =>
          prev.map((p) => (p.id === partnerId ? res.data.partner : p))
        );
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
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
    const prevPartners = partners;
    setPartners((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== partnerId);
      persist({ partners: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_partner",
      payload: { partnerId },
    }).then((res) => {
      if (!res.ok) {
        setPartners(prevPartners);
        setSyncError(res.error || "Could not remove partner.");
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
        actorRole: "Super Admin",
        action: "Removed education partner",
        targetType: "Partner",
        targetRef: existing.partnerCode,
        summary: `Deleted partner ${existing.name} (${existing.partnerCode})`,
      });
    }
  }

  async function updateVendorProfile(
    patch: Partial<VendorPortalProfile> & { logoStorageKey?: string }
  ): Promise<{ ok: boolean; error?: string }> {
    setVendorProfile((prev) => {
      const next = { ...prev, ...patch };
      persist({ vendorProfile: next });
      return next;
    });

    if (!isSupabaseConfigured() || !isLiveAuth) {
      return { ok: true };
    }

    const calls: Promise<{ ok: boolean; data?: { partner?: PartnerRecord }; error?: string }>[] = [];

    if (
      patch.fullName !== undefined ||
      patch.avatarInitials !== undefined ||
      patch.timezone !== undefined ||
      patch.vendorName !== undefined
    ) {
      calls.push(
        syncBackend("/api/crm/mutate", "POST", {
          type: "update_my_profile",
          payload: {
            fullName: patch.fullName,
            avatarInitials: patch.avatarInitials,
            timezone: patch.timezone,
            organizationName: patch.vendorName,
          },
        })
      );
    }

    const partnerPatch: Record<string, unknown> = {};
    if (patch.vendorName !== undefined) partnerPatch.name = patch.vendorName;
    if (patch.contactPerson !== undefined) partnerPatch.contactPerson = patch.contactPerson;
    if (patch.vendorEmail !== undefined) partnerPatch.email = patch.vendorEmail;
    if (patch.contactNumber1 !== undefined) partnerPatch.contactNumber1 = patch.contactNumber1;
    if (patch.contactNumber2 !== undefined) partnerPatch.contactNumber2 = patch.contactNumber2;
    if (patch.website !== undefined) partnerPatch.website = patch.website;
    if (patch.address !== undefined) partnerPatch.address = patch.address;
    if (patch.district !== undefined) partnerPatch.district = patch.district;
    if (patch.city !== undefined) partnerPatch.city = patch.city;
    if (patch.stateProvince !== undefined) partnerPatch.state = patch.stateProvince;
    if (patch.country !== undefined) partnerPatch.country = patch.country;
    if (patch.logoStorageKey !== undefined) partnerPatch.logoStorageKey = patch.logoStorageKey;

    if (activePartner.id && Object.keys(partnerPatch).length > 0) {
      calls.push(
        syncBackend("/api/crm/mutate", "POST", {
          type: "update_partner",
          payload: { partnerId: activePartner.id, patch: partnerPatch },
        }).then((res) => {
          if (res.ok && res.data?.partner) {
            setPartners((prev) =>
              prev.map((p) => (p.id === activePartner.id ? res.data.partner : p))
            );
          }
          return res;
        })
      );
    }

    const results = await Promise.all(calls);
    const failed = results.find((r) => !r.ok);
    if (failed) {
      return { ok: false, error: failed.error || "Could not save profile changes." };
    }
    if (patch.fullName !== undefined || patch.avatarInitials !== undefined) {
      await refreshAuth();
    }
    return { ok: true };
  }

  function buildOptimisticApplication(input: CreateApplicationInput): CrmStudentApplication {
    const partnerCode = activePartner.partnerCode || "GEA-IN-26-P001";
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
      previewUrl: doc.previewUrl?.startsWith("blob:")
        ? doc.previewUrl
        : !isSupabaseConfigured()
          ? doc.previewUrl
          : undefined,
      driveWebUrl: doc.driveWebUrl ?? undefined,
      sha256Hash: doc.sha256Hash || generateSimulatedSha256(doc.fileName, doc.sizeLabel),
      storageKey: doc.storageKey || `vault/${appRef}/${doc.slotKey}_${doc.fileName}`,
      uploadedByRole: "vendor",
      uploadedAt: nowIso,
      verifiedByOps: false,
      sharedWithUniversity: false,
    }));

    const initialStage: WorkflowStage =
      input.status === "Draft" ? "Vendor" : "Super Admin & Operation";

    return {
      id: `app-${Date.now()}`,
      appRef,
      partnerId: activePartner.id,
      partnerCode,
      vendorName: (vendorProfile.vendorName || activePartner.name || activeUser.organizationName || activeUser.fullName),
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
  }

  function applyLocalNewApplicationEffects(
    created: CrmStudentApplication,
    input: CreateApplicationInput
  ) {
    setApplications((prev) => {
      const next = [created, ...prev.filter((a) => a.id !== created.id)];
      persist({ applications: next });
      return next;
    });

    logAudit({
      actorName: (activeUser.fullName || vendorProfile.fullName || "Partner"),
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
        fromEmail: (activeUser.email || vendorProfile.vendorEmail),
        toRole: "Central (Super Admin & Operation)",
        toEmail: "operations@gea-sk.com",
        ccCentral: true,
        ccEmail: "central-audit@gea-sk.com",
        subject: `[${created.appRef}] Application Submitted — ${created.firstName} ${created.lastName}`,
        bodyPreview: `Submitted for ${created.universityName} (${created.programName}). ${created.documents.length} single-entry document(s) attached.`,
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
  }

  function addApplication(input: CreateApplicationInput): CrmStudentApplication {
    const created = buildOptimisticApplication(input);
    const prevApplications = applications;
    applyLocalNewApplicationEffects(created, input);
    void syncBackend("/api/applications", "POST", input).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setSyncError(res.error || "Could not save student application.");
      } else if (res.data?.application) {
        setApplications((prev) =>
          prev.map((a) => (a.id === created.id ? res.data.application : a))
        );
      }
    });
    return created;
  }

  async function submitApplicationAsync(
    input: CreateApplicationInput
  ): Promise<{ ok: boolean; application?: CrmStudentApplication; error?: string }> {
    if (!isSupabaseConfigured() || !isLiveAuth) {
      const created = buildOptimisticApplication(input);
      applyLocalNewApplicationEffects(created, input);
      return { ok: true, application: created };
    }

    const res = await syncBackend("/api/applications", "POST", input);
    if (!res.ok || !res.data?.application) {
      return {
        ok: false,
        error: res.error || "Could not submit application. Please check all required fields.",
      };
    }
    const saved = res.data.application as CrmStudentApplication;
    setApplications((prev) => [saved, ...prev.filter((a) => a.id !== saved.id)]);
    return { ok: true, application: saved };
  }

  async function updateDraftApplicationAsync(
    applicationId: string,
    input: CreateApplicationInput
  ): Promise<{ ok: boolean; application?: CrmStudentApplication; error?: string }> {
    if (!isSupabaseConfigured() || !isLiveAuth) {
      const existing = applications.find((a) => a.id === applicationId);
      if (!existing) {
        return { ok: false, error: "Draft not found." };
      }
      const nowIso = new Date().toISOString();
      const nextStatus: StudentAppStatus =
        input.status === "Draft" ? "Draft" : "Pending Verification";
      const nextStage: WorkflowStage =
        nextStatus === "Draft" ? "Vendor" : "Super Admin & Operation";
      const docs: SingleEntryDocument[] = input.documents.map((doc, i) => ({
        id: `doc-${Date.now()}-${i}`,
        slotKey: doc.slotKey,
        label: doc.label,
        fileName: doc.fileName,
        sizeLabel: doc.sizeLabel,
        previewUrl: doc.previewUrl?.startsWith("blob:")
          ? doc.previewUrl
          : !isSupabaseConfigured()
            ? doc.previewUrl
            : undefined,
        driveWebUrl: doc.driveWebUrl ?? undefined,
        sha256Hash:
          doc.sha256Hash || generateSimulatedSha256(doc.fileName, doc.sizeLabel),
        storageKey:
          doc.storageKey || `vault/${existing.appRef}/${doc.slotKey}_${doc.fileName}`,
        uploadedByRole: "vendor",
        uploadedAt: nowIso,
        verifiedByOps: false,
        sharedWithUniversity: false,
      }));
      const updated: CrmStudentApplication = {
        ...existing,
        ...input,
        status: nextStatus,
        workflowStage: nextStage,
        referenceLink: input.referenceLink?.trim() || existing.referenceLink,
        documents: docs,
        updatedAt: nowIso,
      };
      setApplications((prev) => {
        const next = prev.map((a) => (a.id === applicationId ? updated : a));
        persist({ applications: next });
        return next;
      });
      return { ok: true, application: updated };
    }

    const res = await syncBackend(`/api/applications/${applicationId}`, "PATCH", {
      action: "update_draft",
      draftInput: input,
    });
    if (!res.ok || !res.data?.application) {
      return {
        ok: false,
        error: res.error || "Could not update draft. Please retry.",
      };
    }
    const saved = res.data.application as CrmStudentApplication;
    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? saved : a))
    );
    return { ok: true, application: saved };
  }

  async function deleteDraftApplicationAsync(
    applicationId: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured() || !isLiveAuth) {
      setApplications((prev) => {
        const next = prev.filter((a) => a.id !== applicationId);
        persist({ applications: next });
        return next;
      });
      return { ok: true };
    }

    const res = await syncBackend(`/api/applications/${applicationId}`, "DELETE");
    if (!res.ok) {
      return { ok: false, error: res.error || "Could not delete draft." };
    }
    setApplications((prev) => prev.filter((a) => a.id !== applicationId));
    return { ok: true };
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
    const prevApplications = applications;
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId
          ? { ...app, ...patch, updatedAt: new Date().toISOString() }
          : app
      );
      persist({ applications: next });
      return next;
    });
    void syncBackend(`/api/applications/${applicationId}`, "PATCH", {
      action: "update_stage",
      patch,
    }).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setSyncError(res.error || "Could not update application stage.");
      }
    });
    if (targetApp) {
      const nextStageLabel = patch.workflowStage ?? targetApp.workflowStage;
      const nextStatusLabel = patch.status ?? targetApp.status;
      logAudit({
        actorName: activeUser.fullName || "Operations",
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
      storageKey?: string;
      sha256Hash?: string;
      driveFileId?: string | null;
      driveWebUrl?: string | null;
    }> = []
  ) {
    const targetApp = applications.find((a) => a.id === applicationId);
    if (!targetApp) return;
    const prevApplications = applications;

    const nowIso = new Date().toISOString();
    const addedDocs: SingleEntryDocument[] = extraDocs.map((doc, i) => ({
      id: `doc-${Date.now()}-${i}`,
      slotKey: doc.slotKey,
      label: doc.label,
      fileName: doc.fileName,
      sizeLabel: doc.sizeLabel,
      previewUrl: doc.previewUrl?.startsWith("blob:")
        ? doc.previewUrl
        : !isSupabaseConfigured()
          ? doc.previewUrl
          : undefined,
      driveWebUrl: doc.driveWebUrl ?? undefined,
      sha256Hash: doc.sha256Hash || generateSimulatedSha256(doc.fileName, doc.sizeLabel),
      storageKey: doc.storageKey || `vault/${targetApp.appRef}/${doc.slotKey}_${doc.fileName}`,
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

    void syncBackend(`/api/applications/${applicationId}`, "PATCH", {
      action: "resubmit_partner",
      extraDocs,
    }).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setSyncError(res.error || "Could not submit updated application.");
      } else if (res.data?.application) {
        setApplications((prev) =>
          prev.map((a) => (a.id === applicationId ? res.data.application : a))
        );
      }
    });

    logAudit({
      actorName: (activeUser.fullName || vendorProfile.fullName || "Partner"),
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

    if (!isSupabaseConfigured()) {
      sendMailWithCopy({
        applicationId: targetApp.id,
        appRef: targetApp.appRef,
        fromRole: "Vendor",
        fromEmail: activeUser.email || vendorProfile.vendorEmail,
        toRole: "Central (Super Admin & Operation)",
        toEmail: "operations@gea-sk.com",
        subject: `[${targetApp.appRef}] Partner Submitted Update — ${targetApp.firstName} ${targetApp.lastName}`,
        bodyPreview: `${targetApp.vendorName} submitted the application for Operations verification.`,
        ccCentral: true,
      });
    }
  }

  function addStudentInvoice(input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    invoicePdfStorageKey?: string;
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
    const tempId = `inv-${Date.now()}`;
    const created: StudentInvoiceRecord = {
      id: tempId,
      invoiceNumber: `INV-26-${seq}`,
      invoiceDate: input.invoiceDate,
      applicationId: app?.id,
      appRef: app?.appRef,
      studentName: app ? `${app.firstName} ${app.lastName}` : undefined,
      partnerId: chosenPartner?.id ?? app?.partnerId ?? activePartner.id,
      partnerCode: chosenPartner?.partnerCode ?? app?.partnerCode ?? activePartner.partnerCode,
      vendorName: chosenPartner?.name ?? app?.vendorName ?? (vendorProfile.vendorName || activePartner.name || activeUser.organizationName || activeUser.fullName),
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

    const prevInvoices = invoices;
    setInvoices((prev) => {
      const next = [created, ...prev];
      persist({ invoices: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", { type: "add_invoice", payload: input }).then(
      (res) => {
        if (!res.ok) {
          setInvoices(prevInvoices);
          setSyncError(res.error || "Could not save invoice.");
        } else if (res.data?.invoice) {
          const savedInv = res.data.invoice as StudentInvoiceRecord;
          setInvoices((prev) =>
            prev.map((inv) =>
              inv.id === tempId
                ? {
                    ...savedInv,
                    invoicePdfUrl: savedInv.invoicePdfUrl || input.invoicePdfUrl,
                  }
                : inv
            )
          );
        }
      }
    );
    logAudit({
      actorName:
        created.createdByRole === "master"
          ? "Bhavesh Patel"
          : (activeUser.fullName || vendorProfile.fullName || "Partner"),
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
    const prevInvoices = invoices;
    setInvoices((prev) => {
      const next = prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, ...patch, updatedAt: new Date().toISOString() }
          : inv
      );
      persist({ invoices: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "reconcile_invoice",
      payload: { invoiceId, ...patch },
    }).then((res) => {
      if (!res.ok) {
        setInvoices(prevInvoices);
        setSyncError(res.error || "Could not update invoice payment status.");
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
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

  function deleteInvoice(invoiceId: string) {
    const existing = invoices.find((i) => i.id === invoiceId);
    const prevInvoices = invoices;
    setInvoices((prev) => {
      const next = prev.filter((i) => i.id !== invoiceId);
      persist({ invoices: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_invoice",
      payload: { invoiceId },
    }).then((res) => {
      if (!res.ok) {
        setInvoices(prevInvoices);
        setSyncError(res.error || "Could not delete invoice.");
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
        actorRole: "Super Admin",
        action: "Deleted invoice",
        targetType: "Invoice",
        targetRef: existing.invoiceNumber,
        summary: `Removed ${existing.invoiceNumber} (${existing.particular})`,
      });
    }
  }

  function updateCommissionStage(
    commissionId: string,
    stage: CommissionStatementRecord["stage"],
    settlementRef?: string
  ) {
    const existing = commissions.find((c) => c.id === commissionId);
    const prevCommissions = commissions;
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
    void syncBackend("/api/crm/mutate", "POST", {
      type: "update_commission_stage",
      payload: { commissionId, stage, settlementRef },
    }).then((res) => {
      if (!res.ok) {
        setCommissions(prevCommissions);
        setSyncError(res.error || "Could not update commission stage.");
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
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
    const tempId = `exp-${Date.now()}`;
    const created: MasterExpenseRecord = { ...input, id: tempId };
    const prevExpenses = expenses;
    setExpenses((prev) => {
      const next = [created, ...prev];
      persist({ expenses: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", { type: "add_expense", payload: input }).then(
      (res) => {
        if (!res.ok) {
          setExpenses(prevExpenses);
          setSyncError(res.error || "Could not save expense.");
        } else if (res.data?.expense) {
          setExpenses((prev) =>
            prev.map((e) => (e.id === tempId ? res.data.expense : e))
          );
        }
      }
    );
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
      actorRole: "Super Admin",
      action: "Recorded expense",
      targetType: "MasterData",
      targetRef: created.category,
      summary: `${created.particular} (${created.currency} ${created.amount.toLocaleString("en-IN")})`,
    });
    return created;
  }

  function updateExpense(
    expenseId: string,
    patch: Partial<Omit<MasterExpenseRecord, "id">>
  ) {
    const existing = expenses.find((e) => e.id === expenseId);
    const prevExpenses = expenses;
    setExpenses((prev) => {
      const next = prev.map((e) => (e.id === expenseId ? { ...e, ...patch } : e));
      persist({ expenses: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "update_expense",
      payload: { expenseId, patch },
    }).then((res) => {
      if (!res.ok) {
        setExpenses(prevExpenses);
        setSyncError(res.error || "Could not update expense.");
      } else if (res.data?.expense) {
        setExpenses((prev) =>
          prev.map((e) => (e.id === expenseId ? res.data.expense : e))
        );
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
        actorRole: "Super Admin",
        action: "Updated expense",
        targetType: "MasterData",
        targetRef: patch.category ?? existing.category,
        summary: `Edited ${patch.particular ?? existing.particular}`,
      });
    }
  }

  function updateExpenseStatus(expenseId: string, status: "Pending" | "Paid") {
    const existing = expenses.find((e) => e.id === expenseId);
    const prevExpenses = expenses;
    setExpenses((prev) => {
      const next = prev.map((e) => (e.id === expenseId ? { ...e, status } : e));
      persist({ expenses: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "update_expense_status",
      payload: { expenseId, status },
    }).then((res) => {
      if (!res.ok) {
        setExpenses(prevExpenses);
        setSyncError(res.error || "Could not update expense status.");
      }
    });
    if (existing) {
      logAudit({
        actorName: activeUser.fullName || "Super Admin",
        actorRole: "Super Admin",
        action: `Marked expense ${status}`,
        targetType: "MasterData",
        targetRef: existing.category,
        summary: `${existing.particular} marked ${status}`,
      });
    }
  }

  function deleteExpense(expenseId: string) {
    const prevExpenses = expenses;
    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== expenseId);
      persist({ expenses: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_expense",
      payload: { expenseId },
    }).then((res) => {
      if (!res.ok) {
        setExpenses(prevExpenses);
        setSyncError(res.error || "Could not delete expense.");
      }
    });
  }

  function addIncome(
    input: Omit<MasterIncomeRecord, "id">
  ): MasterIncomeRecord {
    const tempId = `inc-${Date.now()}`;
    const created: MasterIncomeRecord = { ...input, id: tempId };
    const prevIncomes = incomes;
    setIncomes((prev) => {
      const next = [created, ...prev];
      persist({ incomes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "add_income",
      payload: input,
    }).then((res) => {
      if (!res.ok) {
        setIncomes(prevIncomes);
        setSyncError(res.error || "Could not record income.");
      } else if (res.data?.income) {
        setIncomes((prev) =>
          prev.map((i) => (i.id === tempId ? res.data.income : i))
        );
      }
    });
    logAudit({
      actorName: activeUser.fullName || "Super Admin",
      actorRole: "Super Admin",
      action: "Recorded income",
      targetType: "MasterData",
      targetRef: created.stream,
      summary: `${created.particular} (${created.currency} ${created.amount.toLocaleString("en-IN")})`,
    });
    return created;
  }

  function updateIncomeStatus(incomeId: string, status: "Received" | "Pending") {
    const prevIncomes = incomes;
    setIncomes((prev) => {
      const next = prev.map((i) => (i.id === incomeId ? { ...i, status } : i));
      persist({ incomes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "update_income_status",
      payload: { incomeId, status },
    }).then((res) => {
      if (!res.ok) {
        setIncomes(prevIncomes);
        setSyncError(res.error || "Could not update income status.");
      }
    });
  }

  function deleteIncome(incomeId: string) {
    const prevIncomes = incomes;
    setIncomes((prev) => {
      const next = prev.filter((i) => i.id !== incomeId);
      persist({ incomes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_income",
      payload: { incomeId },
    }).then((res) => {
      if (!res.ok) {
        setIncomes(prevIncomes);
        setSyncError(res.error || "Could not delete income entry.");
      }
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
    const tempId = `mail-${Date.now()}`;
    const ccCentral = input.ccCentral ?? true;
    const entry: MailTrackEntry = {
      id: tempId,
      applicationId: input.applicationId,
      appRef: input.appRef,
      fromRole: input.fromRole,
      fromEmail: input.fromEmail || activeUser.email,
      toRole: input.toRole,
      toEmail: input.toEmail || (input.toRole === "Vendor" ? "Partner" : input.toRole),
      ccCentral,
      ccEmail: ccCentral ? "Master Admin CC" : undefined,
      subject: input.subject,
      bodyPreview: input.bodyPreview,
      status: "Sent",
      sentAt: new Date().toISOString(),
    };
    setMailLogs((prev) => {
      const next = [entry, ...prev];
      persist({ mailLogs: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "send_mail",
      payload: input,
    }).then((res) => {
      if (!res.ok) {
        setMailLogs((prev) => prev.filter((m) => m.id !== tempId));
        setSyncError(res.error || "Could not send notification email.");
      } else if (res.data?.mailLog) {
        setMailLogs((prev) =>
          prev.map((m) => (m.id === tempId ? res.data.mailLog : m))
        );
      }
    });
    return entry;
  }

  function startChatThread(input: {
    partnerId?: string;
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
    senderName?: string;
    senderRole?: "vendor" | "admin" | "operation" | "university";
    linkToGchat?: boolean;
  }): CrmChatThread {
    const tempThreadId = `conv-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const resolvedSenderName =
      input.senderName?.trim() ||
      activeUser.fullName ||
      (vendorProfile.vendorName || activePartner.name || activeUser.organizationName || activeUser.fullName) ||
      "Partner";
    const thread: CrmChatThread = {
      id: tempThreadId,
      partnerId: input.partnerId ?? (activePartner.id || undefined),
      recipient: input.recipient,
      subject: input.subject,
      channel: input.linkToGchat ? "CRM + Google Chat" : "Internal CRM",
      updatedAt: nowIso,
      unread: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: resolvedSenderName,
          senderRole: input.senderRole ?? "vendor",
          body: input.message,
          sentAt: nowIso,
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
    void syncBackend("/api/crm/mutate", "POST", {
      type: "start_chat",
      payload: { ...input, senderName: resolvedSenderName },
    }).then((res) => {
      if (!res.ok) {
        setChatThreads((prev) => prev.filter((t) => t.id !== tempThreadId));
        setSyncError(res.error || "Could not start conversation.");
      } else if (res.data?.thread) {
        setChatThreads((prev) =>
          prev.map((t) => (t.id === tempThreadId ? res.data.thread : t))
        );
      }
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
    const trimmed = body.trim();
    if (!trimmed) return;
    const nowIso = new Date().toISOString();
    const tempMsgId = `msg-${Date.now()}`;
    const resolvedSenderName =
      sender?.senderName?.trim() ||
      activeUser.fullName ||
      (vendorProfile.vendorName || activePartner.name || activeUser.organizationName || activeUser.fullName) ||
      "User";
    setChatThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: nowIso,
              unread: false,
              messages: [
                ...t.messages,
                {
                  id: tempMsgId,
                  senderName: resolvedSenderName,
                  senderRole: sender?.senderRole ?? "vendor",
                  body: trimmed,
                  sentAt: nowIso,
                  gchatSynced: t.channel === "CRM + Google Chat",
                },
              ],
            }
          : t
      );
      persist({ chatThreads: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "reply_chat",
      payload: {
        threadId,
        body: trimmed,
        senderName: resolvedSenderName,
        senderRole: sender?.senderRole ?? "vendor",
      },
    }).then((res) => {
      if (res.ok && res.data?.message) {
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === tempMsgId ? res.data.message : m
                  ),
                }
              : t
          )
        );
      } else if (!res.ok) {
        setSyncError(res.error || "Could not deliver chat message.");
        void refreshChatThreads();
      }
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
    const tempId = `note-${Date.now()}`;
    const created: OperationFollowUpNote = {
      id: tempId,
      applicationId: app.id,
      appRef: app.appRef,
      studentName: `${app.firstName} ${app.lastName}`,
      targetRole: input.targetRole,
      note: input.note.trim(),
      followUpDate: input.followUpDate,
      status: "Open",
      createdBy: activeUser.fullName || "Operations",
      createdAt: new Date().toISOString(),
    };
    const prevNotes = operationNotes;
    setOperationNotes((prev) => {
      const next = [created, ...prev];
      persist({ operationNotes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "add_note",
      payload: {
        ...input,
        appRef: app.appRef,
        studentName: `${app.firstName} ${app.lastName}`,
      },
    }).then((res) => {
      if (!res.ok) {
        setOperationNotes(prevNotes);
        setSyncError(res.error || "Could not save follow-up note.");
      } else if (res.data?.note) {
        setOperationNotes((prev) =>
          prev.map((n) => (n.id === tempId ? res.data.note : n))
        );
      }
    });
    logAudit({
      actorName: activeUser.fullName || "Operations",
      actorRole: "Operation",
      action: "Added follow-up note",
      targetType: "Application",
      targetRef: app.appRef,
      summary: `For ${input.targetRole}: ${input.note.trim()}`,
    });
    return created;
  }

  function toggleOperationNoteStatus(noteId: string) {
    const targetNote = operationNotes.find((n) => n.id === noteId);
    if (!targetNote) return;
    const prevNotes = operationNotes;
    const nextStatus = targetNote.status === "Open" ? "Done" : "Open";
    setOperationNotes((prev) => {
      const next = prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              status: nextStatus as OperationFollowUpNote["status"],
            }
          : n
      );
      persist({ operationNotes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "toggle_note",
      payload: { noteId, nextStatus },
    }).then((res) => {
      if (!res.ok) {
        setOperationNotes(prevNotes);
        setSyncError(res.error || "Could not update follow-up status.");
      }
    });
  }

  function deleteOperationNote(noteId: string) {
    const prevNotes = operationNotes;
    setOperationNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      persist({ operationNotes: next });
      return next;
    });
    void syncBackend("/api/crm/mutate", "POST", {
      type: "delete_note",
      payload: { noteId },
    }).then((res) => {
      if (!res.ok) {
        setOperationNotes(prevNotes);
        setSyncError(res.error || "Could not delete follow-up note.");
      }
    });
  }

  function updateDocumentVerification(
    applicationId: string,
    documentId: string,
    patch: { verifiedByOps?: boolean; sharedWithUniversity?: boolean }
  ) {
    const targetApp = applications.find((a) => a.id === applicationId);
    const targetDoc = targetApp?.documents.find((d) => d.id === documentId);
    const prevApplications = applications;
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
    void syncBackend(`/api/applications/${applicationId}`, "PATCH", {
      action: "toggle_document",
      documentId,
      docPatch: patch,
    }).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setSyncError(res.error || "Could not save document verification status.");
      }
    });
    if (targetApp && targetDoc) {
      logAudit({
        actorName: activeUser.fullName || "Operations",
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
    offerLetterStorageKey?: string;
  }) {
    const targetApp = applications.find((a) => a.id === input.applicationId);
    if (!targetApp) return;
    const prevApplications = applications;
    const prevCommissions = commissions;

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
              offerLetterUrl:
                input.offerLetterUrl ??
                (input.offerLetterStorageKey
                  ? `/api/documents/${app.id}/signed-url?kind=offer&redirect=1`
                  : app.offerLetterUrl),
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

    void syncBackend(`/api/applications/${input.applicationId}`, "PATCH", {
      action: "university_decision",
      decision: input.decision,
      notes: input.notes,
      conditions: input.conditions,
      offerLetterName: input.offerLetterName,
      offerLetterStorageKey: input.offerLetterStorageKey,
    }).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setCommissions(prevCommissions);
        setSyncError(res.error || "Could not record admissions decision.");
      }
    });

    logAudit({
      actorName: activeUser.fullName || "University",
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

    if (!isSupabaseConfigured()) {
      sendMailWithCopy({
        applicationId: targetApp.id,
        appRef: targetApp.appRef,
        fromRole: "University",
        fromEmail: activeUser.email || "admissions@university.edu",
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
  }

  function confirmStudentEnrolment(applicationId: string) {
    const targetApp = applications.find((a) => a.id === applicationId);
    if (!targetApp) return;
    const prevApplications = applications;
    const prevCommissions = commissions;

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

    void syncBackend(`/api/applications/${applicationId}`, "PATCH", {
      action: "confirm_enrolment",
    }).then((res) => {
      if (!res.ok) {
        setApplications(prevApplications);
        setCommissions(prevCommissions);
        setSyncError(res.error || "Could not confirm student enrolment.");
      }
    });

    logAudit({
      actorName: activeUser.fullName || "University",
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
        isStoreLoading,
        syncError,
        clearSyncError,
        vendorProfile,
        updateVendorProfile,
        applications,
        addApplication,
        submitApplicationAsync,
        updateDraftApplicationAsync,
        deleteDraftApplicationAsync,
        resubmitPartnerApplication,
        updateApplicationStage,
        invoices,
        addStudentInvoice,
        reconcileInvoice,
        deleteInvoice,
        commissions,
        updateCommissionStage,
        expenses,
        addExpense,
        updateExpense,
        updateExpenseStatus,
        deleteExpense,
        incomes,
        addIncome,
        updateIncomeStatus,
        deleteIncome,
        mailLogs,
        sendMailWithCopy,
        chatThreads,
        startChatThread,
        replyChatThread,
        refreshChatThreads,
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
        universities,
        addUniversity,
        toggleUniversityActive,
        deleteUniversity,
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
