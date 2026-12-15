"use client";

import React, { useState } from "react";
import { Eye, Mail, Send, ShieldCheck } from "lucide-react";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { getVisibleReviewerLabel } from "@/lib/permissions/rbac";
import {
  DocumentViewerDialog,
  type PreviewableDocument,
} from "@/components/common/document-viewer-dialog";
import {
  ApplicationStatusBadge,
  DocumentStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatDateShort, formatDateTime } from "@/lib/utils/format";
import type { UserRole, VendorApplication } from "@/types/crm";
import { cn } from "cn";

function DetailField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-[#5F6368]">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-xs font-medium text-[#1F1F1F] break-words",
          mono && "font-mono break-all"
        )}
      >
        {value && value.trim() ? value : "—"}
      </p>
    </div>
  );
}

export function RecordDetailSheet({
  application,
  role,
  triggerLabel = "Open",
}: {
  application: VendorApplication;
  role: UserRole;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"details" | "documents" | "history">("details");
  const [previewDoc, setPreviewDoc] = useState<PreviewableDocument | null>(null);
  const [selectedReviewerId, setSelectedReviewerId] = useState<string>(
    application.assignedReviewerId ?? ""
  );
  const [assignedLabel, setAssignedLabel] = useState<string | undefined>(
    application.assignedReviewerName
  );
  const [actionBanner, setActionBanner] = useState<string | null>(
    application.lastReminderSentAt
      ? `Reminder sent (${application.lastReminderSentAt})`
      : null
  );

  const canSendVerificationReminder =
    role === "master_admin" &&
    (application.status === "Submitted" ||
      application.status === "Under Review" ||
      application.status === "Awaiting Clarification");

  function handleAssignReviewer() {
    const rev = MOCK_REVIEWERS.find((r) => r.id === selectedReviewerId);
    if (!rev) return;
    setAssignedLabel(rev.reviewerCode ? `Reviewer ${rev.reviewerCode}` : rev.fullName);
    setActionBanner(
      `Assigned ${rev.fullName} and sent review notification.`
    );
  }

  function handleSendReminderMail() {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setActionBanner(
      `Reminder mail queued to ${assignedLabel ?? "Verification Team"} (Today at ${nowLabel}).`
    );
  }

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
            />
          }
        >
          {triggerLabel}
        </SheetTrigger>

        <SheetContent
          side="right"
          className="flex w-[94vw] sm:w-[54vw] lg:w-[50vw] flex-col bg-white p-0"
        >
          {/* Sticky Clean Header */}
          <SheetHeader className="border-b border-[#E8EAED] px-6 py-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="font-mono text-xs font-semibold text-[#1967D2]">
                {application.applicationId}
              </span>
              <ApplicationStatusBadge status={application.status} />
              <span className="text-[11px] text-[#5F6368]">
                · v{application.currentVersion}
              </span>
            </div>
            <SheetTitle className="text-base font-semibold text-[#1F1F1F] leading-snug">
              {application.title}
            </SheetTitle>
            <SheetDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5F6368]">
              <span>{application.vendorCompanyName}</span>
              <span>· Updated {formatDateTime(application.updatedAt)}</span>
              <span className="inline-flex items-center gap-1 text-[#1967D2] font-medium">
                <ShieldCheck className="size-3.5" />
                {getVisibleReviewerLabel(role, assignedLabel)}
              </span>
            </SheetDescription>

            {/* Drawer Tabs */}
            <div className="flex items-center gap-1 pt-2">
              {(
                [
                  { id: "details", label: "Details" },
                  {
                    id: "documents",
                    label: `Documents (${application.attachedDocuments.length})`,
                  },
                  {
                    id: "history",
                    label: `History (${application.revisions.length})`,
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    tab === item.id
                      ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
                      : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#1F1F1F]"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </SheetHeader>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {(application.clarificationNote ||
              application.verificationDecisionNote) && (
              <div className="rounded-xl border border-[#FCE8B2] bg-[#FEF7E0] px-4 py-3 text-xs text-[#B06000]">
                <span className="font-semibold">
                  {application.clarificationNote ? "Clarification: " : "Decision: "}
                </span>
                {application.clarificationNote ??
                  application.verificationDecisionNote}
              </div>
            )}

            {tab === "details" && (
              <div className="divide-y divide-[#F1F3F4]">
                {/* Student Details */}
                {application.applicationType === "Student Dossier" &&
                  application.studentDetails && (
                    <div className="pb-5 space-y-3">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                        Student Information
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <DetailField
                          label="Student Full Name"
                          value={application.studentDetails.studentFullName}
                        />
                        <DetailField
                          label="Date of Birth"
                          value={application.studentDetails.dateOfBirth}
                        />
                        <DetailField
                          label="Father's Name"
                          value={application.studentDetails.fatherName}
                        />
                        <DetailField
                          label="Mother's Name"
                          value={application.studentDetails.motherName}
                        />
                        <DetailField
                          label="Passport / ID Number"
                          value={application.studentDetails.passportOrIdNumber}
                          mono
                        />
                        <DetailField
                          label="Phone"
                          value={application.studentDetails.phone}
                        />
                        <DetailField
                          label="Email"
                          value={application.studentDetails.email}
                          mono
                        />
                        <DetailField
                          label="University / Program"
                          value={application.studentDetails.institutionOrProgram}
                        />
                        <DetailField
                          label="Marksheet Score"
                          value={application.studentDetails.marksheetScoreSummary}
                        />
                        <DetailField
                          label="Nationality"
                          value={application.studentDetails.nationality}
                        />
                        <div className="sm:col-span-2">
                          <DetailField
                            label="Address"
                            value={application.studentDetails.address}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                {/* Company Details */}
                {application.applicationType === "Company Registration" && (
                  <div className="pb-5 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                      Company Information
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <DetailField
                        label="Legal Name"
                        value={
                          application.companyDetails?.legalName ??
                          application.vendorCompanyName
                        }
                      />
                      <DetailField
                        label="Registration / Tax ID"
                        value={application.companyDetails?.registrationNumber}
                        mono
                      />
                      <DetailField
                        label="Primary Contact"
                        value={
                          application.companyDetails?.primaryContactName ??
                          application.authorizedSignatory
                        }
                      />
                      <DetailField
                        label="Email"
                        value={
                          application.companyDetails?.primaryContactEmail ??
                          application.vendorContactEmail
                        }
                        mono
                      />
                      <DetailField
                        label="Phone"
                        value={application.companyDetails?.primaryContactPhone}
                      />
                      <DetailField
                        label="Country"
                        value={application.companyDetails?.country}
                      />
                      <div className="sm:col-span-2">
                        <DetailField
                          label="Address"
                          value={application.companyDetails?.address}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Partner Details */}
                {application.applicationType === "B2B Partner Case" && (
                  <div className="pb-5 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                      Partner Information
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <DetailField
                        label="Partner Organization"
                        value={
                          application.partnerDetails?.partnerName ??
                          application.vendorCompanyName
                        }
                      />
                      <DetailField
                        label="Trade License No."
                        value={application.partnerDetails?.tradeLicenseNumber}
                        mono
                      />
                      <DetailField
                        label="Contact Name"
                        value={application.partnerDetails?.contactName}
                      />
                      <DetailField
                        label="Contact Email"
                        value={application.partnerDetails?.contactEmail}
                        mono
                      />
                      <div className="sm:col-span-2">
                        <DetailField
                          label="Scope"
                          value={
                            application.partnerDetails?.serviceScope ??
                            application.b2bScopeSummary
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Bank & Payout Details */}
                <div className="pt-5 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                    Bank &amp; Payout Details
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <DetailField
                      label="Bank Name"
                      value={application.bankPayoutDetails.bankName}
                    />
                    <DetailField
                      label="Account Holder"
                      value={application.bankPayoutDetails.accountHolderName}
                    />
                    <DetailField
                      label="Account / IBAN"
                      value={application.bankPayoutDetails.accountOrIban}
                      mono
                    />
                    <DetailField
                      label="SWIFT / BIC"
                      value={application.bankPayoutDetails.swiftCode}
                      mono
                    />
                    <DetailField
                      label="Tax / VAT ID"
                      value={application.bankPayoutDetails.taxOrVatId}
                      mono
                    />
                    <DetailField
                      label="Currency"
                      value={application.bankPayoutDetails.payoutCurrency}
                    />
                  </div>
                </div>
              </div>
            )}

            {tab === "documents" && (
              <div className="divide-y divide-[#F1F3F4]">
                {application.attachedDocuments.length === 0 ? (
                  <p className="py-6 text-xs text-[#5F6368]">
                    No documents attached yet.
                  </p>
                ) : (
                  application.attachedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-[#1F1F1F]">
                          {doc.label}
                        </p>
                        <p className="font-mono text-[11px] text-[#5F6368] break-all">
                          {doc.originalFileName} · v{doc.version} · {doc.fileSizeLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <DocumentStatusBadge status={doc.reviewStatus} />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setPreviewDoc({
                              label: doc.label,
                              fileName: doc.originalFileName,
                              version: doc.version,
                              fileSizeLabel: doc.fileSizeLabel,
                              uploadedAt: doc.uploadedAt,
                              previewSummary: doc.previewSummary,
                              isAnonymized: false,
                            })
                          }
                          className="h-7 rounded-full border-[#DADCE0] bg-white px-2.5 text-[11px] cursor-pointer"
                        >
                          <Eye className="mr-1 size-3" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "history" && (
              <div className="divide-y divide-[#F1F3F4]">
                {application.revisions.map((rev) => (
                  <div
                    key={rev.version}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#1F1F1F]">
                        Version {rev.version}
                      </span>
                      <p className="mt-0.5 text-[#5F6368]">{rev.summary}</p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <NeutralToneBadge label={rev.statusAtRevision} tone="neutral" />
                      <p className="text-[11px] text-[#5F6368]">
                        {formatDateShort(rev.submittedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Bottom Admin Controls (Assign + Send Reminder Mail) */}
          {role === "master_admin" && application.status !== "Draft" && (
            <div className="border-t border-[#E8EAED] bg-[#F8F9FA] px-6 py-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Assign C Verification reviewer"
                  value={selectedReviewerId}
                  onChange={(e) => setSelectedReviewerId(e.target.value)}
                  className="h-9 flex-1 min-w-[180px] rounded-full border border-[#DADCE0] bg-white px-3.5 text-xs text-[#1F1F1F]"
                >
                  <option value="">Select reviewer...</option>
                  {MOCK_REVIEWERS.map((rev) => (
                    <option key={rev.id} value={rev.id}>
                      {rev.fullName} ({rev.activeAssignments} active)
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!selectedReviewerId}
                  onClick={handleAssignReviewer}
                  className="h-9 rounded-full border-[#DADCE0] bg-white px-4 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                >
                  Assign
                </Button>
                {canSendVerificationReminder && (
                  <Button
                    type="button"
                    onClick={handleSendReminderMail}
                    className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC] cursor-pointer"
                  >
                    <Send className="mr-1.5 size-3.5" />
                    Send Reminder Mail
                  </Button>
                )}
              </div>

              {actionBanner && (
                <div className="flex items-center gap-1.5 rounded-lg bg-[#E6F4EA] px-3 py-1.5 text-[11px] font-medium text-[#137333]">
                  <Mail className="size-3.5 shrink-0" />
                  {actionBanner}
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <DocumentViewerDialog
        doc={previewDoc}
        open={previewDoc !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewDoc(null);
        }}
      />
    </>
  );
}
