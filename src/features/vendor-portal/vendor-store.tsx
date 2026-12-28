"use client";

import React from "react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore, type CreateApplicationInput } from "@/features/crm-store/crm-store";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  CommissionStatementRecord,
  CrmChatThread,
  CrmStudentApplication,
  MailTrackEntry,
  MasterUniversity,
  PartnerRecord,
  StudentInvoiceRecord,
  VendorLoginEntry,
  VendorPortalProfile,
} from "@/features/crm-store/crm-types";

export function VendorPortalProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useVendorPortal(): {
  profile: VendorPortalProfile;
  activePartner: PartnerRecord;
  updateProfile: (
    patch: Partial<VendorPortalProfile> & { logoStorageKey?: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  applications: CrmStudentApplication[];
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
  invoices: StudentInvoiceRecord[];
  addStudentInvoice: (input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    invoicePdfStorageKey?: string;
    applicationId?: string;
    subVendorName?: string;
  }) => StudentInvoiceRecord;
  commissions: CommissionStatementRecord[];
  mailLogs: MailTrackEntry[];
  sendMailWithCopy: (input: {
    applicationId?: string;
    appRef?: string;
    toEmail: string;
    subject: string;
    bodyPreview: string;
  }) => MailTrackEntry;
  conversations: CrmChatThread[];
  startConversation: (input: {
    recipient: string;
    subject: string;
    message: string;
    attachmentName?: string;
    linkToGchat?: boolean;
  }) => CrmChatThread;
  replyToConversation: (threadId: string, body: string) => void;
  universities: MasterUniversity[];
  loginHistory: VendorLoginEntry[];
} {
  const crm = useCrmStore();
  const { activeUser } = useRoleContext();
  const partnerId = crm.activePartner.id;

  const partnerApps =
    isSupabaseConfigured() || !partnerId
      ? crm.applications
      : crm.applications.filter((a) => a.partnerId === partnerId);
  const partnerAppIds = new Set(partnerApps.map((a) => a.id));

  // Strictly isolate Vendor mail logs to Partner's own applications or Partner-directed mails
  const partnerMails = crm.mailLogs.filter(
    (m) =>
      (m.applicationId && partnerAppIds.has(m.applicationId)) ||
      m.fromRole === "Vendor" ||
      m.toRole === "Vendor"
  );

  const vendorSenderLabel =
    crm.vendorProfile.vendorName &&
    activeUser.fullName &&
    crm.vendorProfile.vendorName !== activeUser.fullName
      ? `${activeUser.fullName} · ${crm.vendorProfile.vendorName}`
      : activeUser.fullName || crm.vendorProfile.vendorName || "Partner";

  return {
    profile: crm.vendorProfile,
    activePartner: crm.activePartner,
    updateProfile: crm.updateVendorProfile,
    applications: partnerApps,
    addApplication: crm.addApplication,
    submitApplicationAsync: crm.submitApplicationAsync,
    updateDraftApplicationAsync: crm.updateDraftApplicationAsync,
    deleteDraftApplicationAsync: crm.deleteDraftApplicationAsync,
    resubmitPartnerApplication: crm.resubmitPartnerApplication,
    invoices:
      isSupabaseConfigured() || !partnerId
        ? crm.invoices
        : crm.invoices.filter((i) => i.partnerId === partnerId),
    addStudentInvoice: (input) =>
      crm.addStudentInvoice({ ...input, createdByRole: "vendor" }),
    commissions:
      isSupabaseConfigured() || !partnerId
        ? crm.commissions
        : crm.commissions.filter((c) => c.partnerId === partnerId),
    mailLogs: partnerMails,
    sendMailWithCopy: (input) =>
      crm.sendMailWithCopy({
        applicationId: input.applicationId,
        appRef: input.appRef,
        fromRole: "Vendor",
        fromEmail: activeUser.email || crm.vendorProfile.vendorEmail,
        toRole: "Central (Super Admin & Operation)",
        toEmail: input.toEmail,
        subject: input.subject,
        bodyPreview: input.bodyPreview,
        ccCentral: true,
      }),
    conversations: crm.chatThreads,
    startConversation: (input) =>
      crm.startChatThread({
        ...input,
        senderName: vendorSenderLabel,
        senderRole: "vendor",
        linkToGchat: input.linkToGchat ?? true,
      }),
    replyToConversation: (threadId, body) =>
      crm.replyChatThread(threadId, body, {
        senderName: vendorSenderLabel,
        senderRole: "vendor",
      }),
    universities: crm.universities,
    loginHistory: crm.loginHistory,
  };
}
