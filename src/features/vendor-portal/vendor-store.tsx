"use client";

import React from "react";
import { useCrmStore, type CreateApplicationInput } from "@/features/crm-store/crm-store";
import type {
  CommissionStatementRecord,
  CrmChatThread,
  CrmStudentApplication,
  MailTrackEntry,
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
  updateProfile: (patch: Partial<VendorPortalProfile>) => void;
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
  invoices: StudentInvoiceRecord[];
  addStudentInvoice: (input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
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
  loginHistory: VendorLoginEntry[];
} {
  const crm = useCrmStore();
  const partnerId = crm.activePartner.id;

  const partnerApps = crm.applications.filter((a) => a.partnerId === partnerId);
  const partnerAppIds = new Set(partnerApps.map((a) => a.id));

  // Strictly isolate Vendor mail logs to Partner's own applications or Partner-directed mails
  const partnerMails = crm.mailLogs.filter(
    (m) =>
      (m.applicationId && partnerAppIds.has(m.applicationId)) ||
      m.fromRole === "Vendor" ||
      m.toRole === "Vendor"
  );

  return {
    profile: crm.vendorProfile,
    activePartner: crm.activePartner,
    updateProfile: crm.updateVendorProfile,
    applications: partnerApps,
    addApplication: crm.addApplication,
    resubmitPartnerApplication: crm.resubmitPartnerApplication,
    invoices: crm.invoices.filter((i) => i.partnerId === partnerId),
    addStudentInvoice: (input) =>
      crm.addStudentInvoice({ ...input, createdByRole: "vendor" }),
    commissions: crm.commissions.filter((c) => c.partnerId === partnerId),
    mailLogs: partnerMails,
    sendMailWithCopy: (input) =>
      crm.sendMailWithCopy({
        applicationId: input.applicationId,
        appRef: input.appRef,
        fromRole: "Vendor",
        fromEmail: crm.vendorProfile.vendorEmail,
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
        senderName: crm.vendorProfile.vendorName,
        senderRole: "vendor",
        linkToGchat: input.linkToGchat ?? true,
      }),
    replyToConversation: (threadId, body) =>
      crm.replyChatThread(threadId, body, {
        senderName: crm.vendorProfile.vendorName,
        senderRole: "vendor",
      }),
    loginHistory: crm.loginHistory,
  };
}
