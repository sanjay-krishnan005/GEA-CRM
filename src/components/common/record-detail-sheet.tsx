"use client";

import React, { useState } from "react";
import {
  Building2,
  CreditCard,
  Eye,
  FileText,
  GraduationCap,
  Handshake,
  History,
  ShieldCheck,
} from "lucide-react";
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
      <p className="text-[11px] text-[#777777]">{label}</p>
      <p
        className={`mt-0.5 text-xs font-medium text-[#171717] break-words ${
          mono ? "font-mono break-all" : ""
        }`}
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
  const [previewDoc, setPreviewDoc] = useState<PreviewableDocument | null>(null);

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium cursor-pointer"
            />
          }
        >
          <Eye className="mr-1.5 size-3.5" />
          {triggerLabel}
        </SheetTrigger>

        <SheetContent
          side="right"
          className="w-full sm:max-w-2xl bg-[#F4F4F2] p-0 overflow-y-auto"
        >
          <SheetHeader className="border-b border-[#E8E8E6] bg-white px-6 py-5">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="font-mono text-xs font-semibold text-[#171717]">
                {application.applicationId}
              </span>
              <NeutralToneBadge label={application.applicationType} tone="info" />
              <ApplicationStatusBadge status={application.status} />
            </div>
            <SheetTitle className="mt-1.5 text-base font-semibold text-[#171717] leading-snug">
              {application.title}
            </SheetTitle>
            <SheetDescription className="text-xs text-[#777777]">
              Updated {formatDateTime(application.updatedAt)} · Version{" "}
              {application.currentVersion}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 p-5 sm:p-6">
            {/* Clarification / Decision Note */}
            {(application.clarificationNote ||
              application.verificationDecisionNote) && (
              <div className="rounded-2xl border border-[#F5DFAF] bg-[#FFF0D6]/70 px-4 py-3 text-xs text-[#6E490D]">
                <span className="font-semibold">
                  {application.clarificationNote ? "Clarification: " : "Decision: "}
                </span>
                {application.clarificationNote ??
                  application.verificationDecisionNote}
              </div>
            )}

            {/* 1. Student & Family Details (when Student Dossier — no company clutter!) */}
            {application.applicationType === "Student Dossier" &&
              application.studentDetails && (
                <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                      <GraduationCap className="size-4" />
                      Student &amp; Marksheet Details
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8]">
                      <ShieldCheck className="size-3.5" />
                      {getVisibleReviewerLabel(
                        role,
                        application.assignedReviewerName
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                      label="Gender & Nationality"
                      value={`${application.studentDetails.gender} · ${application.studentDetails.nationality}`}
                    />
                    <DetailField
                      label="Passport / ID Number"
                      value={application.studentDetails.passportOrIdNumber}
                      mono
                    />
                    <DetailField
                      label="Student Phone"
                      value={application.studentDetails.phone}
                    />
                    <DetailField
                      label="Student Email"
                      value={application.studentDetails.email}
                      mono
                    />
                    <div className="sm:col-span-2">
                      <DetailField
                        label="Address"
                        value={application.studentDetails.address}
                      />
                    </div>
                    <DetailField
                      label="University / Program"
                      value={application.studentDetails.institutionOrProgram}
                    />
                    <DetailField
                      label="Academic Year"
                      value={application.studentDetails.academicYear}
                    />
                    <DetailField
                      label="Previous Qualification"
                      value={application.studentDetails.previousQualification}
                    />
                    <DetailField
                      label="Marksheet Score"
                      value={application.studentDetails.marksheetScoreSummary}
                    />
                  </div>
                </div>
              )}

            {/* 2. Company Details (when Company Registration) */}
            {application.applicationType === "Company Registration" && (
              <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                    <Building2 className="size-4" />
                    Company Details
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8]">
                    <ShieldCheck className="size-3.5" />
                    {getVisibleReviewerLabel(
                      role,
                      application.assignedReviewerName
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <DetailField
                    label="Legal Company Name"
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
                    label="Business Type"
                    value={application.companyDetails?.businessType}
                  />
                  <DetailField
                    label="Incorporation Date"
                    value={application.companyDetails?.incorporationDate}
                  />
                  <DetailField
                    label="Country"
                    value={application.companyDetails?.country}
                  />
                  <DetailField
                    label="Annual Turnover"
                    value={application.companyDetails?.annualTurnover}
                  />
                  <DetailField
                    label="Primary Contact"
                    value={
                      application.companyDetails?.primaryContactName ??
                      application.authorizedSignatory
                    }
                  />
                  <DetailField
                    label="Contact Email"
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
                    label="Website"
                    value={application.companyDetails?.website}
                    mono
                  />
                  <div className="sm:col-span-2">
                    <DetailField
                      label="Registered Address"
                      value={application.companyDetails?.address}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. Partner Case Details (when B2B Partner Case) */}
            {application.applicationType === "B2B Partner Case" && (
              <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                    <Handshake className="size-4" />
                    Partner Details
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#315FB8]">
                    <ShieldCheck className="size-3.5" />
                    {getVisibleReviewerLabel(
                      role,
                      application.assignedReviewerName
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                    label="Country & Region"
                    value={`${application.partnerDetails?.country ?? ""} · ${application.regionTier}`}
                  />
                  <DetailField
                    label="Partnership Tier"
                    value={application.partnerDetails?.partnershipTier}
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
                      label="Service Scope"
                      value={
                        application.partnerDetails?.serviceScope ??
                        application.b2bScopeSummary
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submission Attribution (for Master Admin & Vendor clarity) */}
            <div className="rounded-2xl border border-[#E8E8E6] bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#777777]">
                Submitted by:{" "}
                <strong className="text-[#171717]">
                  {application.submittedByName} ({application.submittedByRole})
                </strong>
              </span>
              {role === "master_admin" && (
                <span className="text-[#777777]">
                  Vendor account:{" "}
                  <strong className="text-[#171717]">
                    {application.vendorCompanyName}
                  </strong>
                </span>
              )}
            </div>

            {/* Bank & Payout Details */}
            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8E8E6] pb-3 text-xs font-semibold text-[#171717]">
                <CreditCard className="size-4" />
                Bank &amp; Payout Details
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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

            {/* Stored Documents (Every document can be opened & viewed!) */}
            <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E8E8E6] pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717]">
                  <FileText className="size-4" />
                  Documents ({application.attachedDocuments.length})
                </span>
              </div>

              {application.attachedDocuments.length === 0 ? (
                <p className="text-xs text-[#777777]">No documents attached.</p>
              ) : (
                <div className="divide-y divide-[#E8E8E6]/70">
                  {application.attachedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-[#171717]">
                          {doc.label}
                        </p>
                        <p className="font-mono text-[11px] text-[#777777] break-all">
                          {doc.originalFileName} · v{doc.version} ·{" "}
                          {doc.fileSizeLabel}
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
                          className="h-7 rounded-lg border-[#E8E8E6] bg-white px-2.5 text-[11px] cursor-pointer"
                        >
                          <Eye className="mr-1 size-3" />
                          Open
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Revision History */}
            {application.revisions.length > 0 && (
              <div className="rounded-2xl border border-[#E8E8E6] bg-white p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-[#E8E8E6] pb-3 text-xs font-semibold text-[#171717]">
                  <History className="size-4" />
                  Version History
                </div>
                <div className="space-y-2">
                  {application.revisions.map((rev) => (
                    <div
                      key={rev.version}
                      className="flex items-start justify-between gap-2 text-xs"
                    >
                      <span className="text-[#171717]">
                        <strong>v{rev.version}:</strong> {rev.summary}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#777777]">
                        {formatDateShort(rev.submittedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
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
