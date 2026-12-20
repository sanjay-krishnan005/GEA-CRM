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
  invoices: StudentInvoiceRecord[];
  addStudentInvoice: (input: {
    invoiceDate: string;
    particular: string;
    amountInvoiced: number;
    invoicePdfName: string;
    invoicePdfUrl?: string;
    applicationId?: string;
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

  return {
    profile: crm.vendorProfile,
    activePartner: crm.activePartner,
    updateProfile: crm.updateVendorProfile,
    applications: crm.applications.filter((a) => a.partnerId === partnerId),
    addApplication: crm.addApplication,
    invoices: crm.invoices.filter((i) => i.partnerId === partnerId),
    addStudentInvoice: (input) =>
      crm.addStudentInvoice({ ...input, createdByRole: "vendor" }),
    commissions: crm.commissions.filter((c) => c.partnerId === partnerId),
    mailLogs: crm.mailLogs,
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
        recipient: input.recipient,
        subject: input.subject,
        message: input.message,
        attachmentName: input.attachmentName,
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
