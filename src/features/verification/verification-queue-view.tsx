"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Eye,
  FileText,
  Lock,
  MessageSquareMore,
  XCircle,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_DOCUMENTS } from "@/features/documents/mock-documents";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { getVerificationCaseColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrencyUsd, formatDateShort } from "@/lib/utils/format";
import type { AnonymizedVerificationCase, ApplicationStatus } from "@/types/crm";
import { cn } from "cn";

const REVIEW_STEPS = [
  { id: 1, label: "Application Info" },
  { id: 2, label: "B2B Info" },
  { id: 3, label: "Payment Info" },
  { id: 4, label: "Documents" },
  { id: 5, label: "Decision" },
] as const;

export function VerificationQueueView({
  title,
  description,
  filterStatus,
  showDecisionWorkbench = false,
}: {
  title: string;
  description: string;
  filterStatus?: ApplicationStatus | "pending";
  showDecisionWorkbench?: boolean;
}) {
  const allCases = useMemo(() => getAssignedAnonymizedCases(), []);
  const scopedCases = useMemo(
    () =>
      allCases.filter((item) => {
        if (!filterStatus) return true;
        if (filterStatus === "pending") {
          return item.status === "Under Review" || item.status === "Submitted";
        }
        return item.status === filterStatus;
      }),
    [allCases, filterStatus]
  );

  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    () => scopedCases[0]?.applicationId ?? allCases[0]?.applicationId ?? ""
  );
  const [reviewStep, setReviewStep] = useState(1);
  const [comment, setComment] = useState("");
  const [selectedDecision, setSelectedDecision] = useState<
    "approve" | "clarify" | "reject" | null
  >(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [completedDecision, setCompletedDecision] = useState<{
    caseId: string;
    anonRef: string;
    outcome: string;
    note: string;
  } | null>(null);
  const [previewDocName, setPreviewDocName] = useState<string | null>(null);

  const selectedCase: AnonymizedVerificationCase | null =
    scopedCases.find((c) => c.applicationId === selectedCaseId) ??
    scopedCases[0] ??
    null;

  // Authorized anonymized payment summary (no bank/contact/vendor identity)
  const authorizedPaymentSummary = useMemo(() => {
    if (!selectedCase) return null;
    const match = MOCK_APPLICATIONS.find(
      (a) => a.applicationId === selectedCase.applicationId
    );
    if (!match) return null;
    return {
      amountUsd: match.paymentAmountUsd,
      paymentStatus: match.paymentStatus,
    };
  }, [selectedCase]);

  // Approved anonymized documents only (never originalFileName or vendorCompanyName)
  const anonymizedDocs = useMemo(() => {
    if (!selectedCase) return [];
    return MOCK_DOCUMENTS.filter(
      (d) =>
        d.applicationId === selectedCase.applicationId &&
        d.redactedFileName !== undefined
    ).map((d) => ({
      id: d.id,
      documentType: d.documentType,
      anonymizedFileName: d.redactedFileName as string,
      version: d.version,
      fileSizeLabel: d.fileSizeLabel,
      reviewStatus: d.reviewStatus,
      uploadedAt: d.uploadedAt,
    }));
  }, [selectedCase]);

  function selectCase(caseId: string) {
    setSelectedCaseId(caseId);
    setReviewStep(1);
    setSelectedDecision(null);
    setDecisionError(null);
    setCompletedDecision(null);
    setPreviewDocName(null);
  }

  function handleSubmitDecision() {
    if (!selectedCase || !selectedDecision) return;

    if (
      (selectedDecision === "clarify" || selectedDecision === "reject") &&
      comment.trim().length < 8
    ) {
      setDecisionError(
        selectedDecision === "clarify"
          ? "Please write a clear explanation of what the applicant needs to fix or clarify."
          : "Please provide a clear reason before rejecting this application."
      );
      return;
    }

    const outcomeLabel =
      selectedDecision === "approve"
        ? "Approved"
        : selectedDecision === "clarify"
          ? "Clarification Requested"
          : "Rejected";

    setDecisionError(null);
    setCompletedDecision({
      caseId: selectedCase.applicationId,
      anonRef: selectedCase.anonymizedRef,
      outcome: outcomeLabel,
      note: comment.trim(),
    });
    setComment("");
    setSelectedDecision(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        confidentialityNote="Confidential Review Mode — Vendor names and contact details are hidden"
      />

      {/* Case Selector Pills when reviewing */}
      {showDecisionWorkbench && scopedCases.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#777777]">
            Select application to review:
          </span>
          {scopedCases.map((item) => {
            const active = selectedCase?.applicationId === item.applicationId;
            return (
              <button
                key={item.applicationId}
                type="button"
                onClick={() => selectCase(item.applicationId)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[#171717] bg-[#171717] text-white"
                    : "border-[#E8E8E6] bg-white text-[#171717] hover:bg-[#F7F7F5]"
                )}
              >
                <span className="font-mono">{item.applicationId}</span>
                <span className={active ? "text-white/75" : "text-[#777777]"}>
                  ({item.anonymizedRef})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5-Step Guided Review Flow */}
      {showDecisionWorkbench && selectedCase && (
        <div className="crm-card rounded-2xl p-5 sm:p-7 space-y-6">
          {/* Case Header */}
          <div className="flex flex-col gap-3 border-b border-[#E8E8E6] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#171717]">
                  {selectedCase.applicationId}
                </span>
                <NeutralToneBadge label={selectedCase.anonymizedRef} tone="neutral" />
                <ApplicationStatusBadge status={selectedCase.status} />
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-[#171717]">
                {selectedCase.applicationScope}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6EEFF] px-3 py-1 text-[11px] font-medium text-[#315FB8] shrink-0">
              <Lock className="size-3" />
              Identity Protected
            </span>
          </div>

          {/* 5-Step Progress Indicator */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            {REVIEW_STEPS.map((step, index) => {
              const isDone = step.id < reviewStep;
              const isActive = step.id === reviewStep;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => setReviewStep(step.id)}
                    className="flex items-center gap-2 rounded-xl px-2 py-1 text-left shrink-0 cursor-pointer"
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-[11px] font-semibold",
                        isDone && "bg-[#DDF3E3] text-[#237A43]",
                        isActive && "bg-[#171717] text-white",
                        !isDone && !isActive && "bg-[#EFEFED] text-[#777777]"
                      )}
                    >
                      {isDone ? <Check className="size-3" /> : step.id}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium whitespace-nowrap",
                        isActive ? "text-[#171717] font-semibold" : "text-[#777777]"
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                  {index < REVIEW_STEPS.length - 1 && (
                    <div
                      className={cn(
                        "h-px min-w-3 flex-1",
                        step.id < reviewStep ? "bg-[#237A43]" : "bg-[#E8E8E6]"
                      )}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {completedDecision ? (
            <div className="rounded-2xl border border-[#BEE5C9] bg-[#DDF3E3]/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#237A43]">
                <CheckCircle2 className="size-5" />
                <h3 className="text-sm font-semibold">
                  Decision Recorded: {completedDecision.outcome}
                </h3>
              </div>
              <p className="text-xs text-[#1D5E34]">
                Application {completedDecision.caseId} ({completedDecision.anonRef}) has
                been updated. The applicant will be notified without revealing your
                identity.
              </p>
              {completedDecision.note && (
                <p className="rounded-xl bg-white/80 px-3 py-2 text-xs text-[#171717]">
                  <span className="font-semibold">Recorded comment: </span>
                  {completedDecision.note}
                </p>
              )}
            </div>
          ) : (
            <div className="min-h-48">
              {/* STEP 1: Application Information */}
              {reviewStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Step 1: Review Application Information
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Application ID</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#171717]">
                        {selectedCase.applicationId}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Confidential Reference</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-[#171717]">
                        {selectedCase.anonymizedRef}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Submission Date</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        {formatDateShort(
                          selectedCase.submittedAt ?? selectedCase.updatedAt
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Current Version</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        Version {selectedCase.currentVersion}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Last Updated</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        {formatDateShort(selectedCase.updatedAt)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5">
                      <p className="text-[11px] text-[#777777]">Applicant Identity</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#315FB8]">
                        Hidden for independent review
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: B2B Information */}
              {reviewStep === 2 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Step 2: Review B2B Information
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4">
                      <p className="text-[11px] text-[#777777]">Business Category</p>
                      <p className="mt-1 text-sm font-semibold text-[#171717]">
                        {selectedCase.businessCategory}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4">
                      <p className="text-[11px] text-[#777777]">Operating Region</p>
                      <p className="mt-1 text-sm font-semibold text-[#171717]">
                        {selectedCase.regionTier}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-2">
                    <p className="text-xs font-semibold text-[#171717]">
                      Revision Notes
                    </p>
                    {selectedCase.revisionHistory.length === 0 ? (
                      <p className="text-xs text-[#777777]">
                        Initial submission under review.
                      </p>
                    ) : (
                      selectedCase.revisionHistory.map((rev) => (
                        <div
                          key={rev.version}
                          className="flex items-start justify-between gap-3 border-t border-[#E8E8E6]/70 pt-2 text-xs first:border-t-0 first:pt-0"
                        >
                          <span className="text-[#171717]">
                            <strong>v{rev.version}:</strong> {rev.summary}
                          </span>
                          <span className="shrink-0 text-[11px] text-[#777777]">
                            {formatDateShort(rev.submittedAt)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: Authorized Payment Information */}
              {reviewStep === 3 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Step 3: Review Authorized Payment Information
                  </h3>
                  <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
                      <CreditCard className="size-4" />
                      Authorized Fee Verification Summary
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] text-[#777777]">
                          Application Fee Tier
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#171717]">
                          {authorizedPaymentSummary
                            ? formatCurrencyUsd(authorizedPaymentSummary.amountUsd)
                            : "Standard Tier"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#777777]">
                          Payment Verification Status
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#237A43]">
                          {authorizedPaymentSummary?.paymentStatus ?? "Verified"}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#777777]">
                      Bank account numbers, card details, and billing contacts are
                      removed from this view to protect applicant privacy.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 4: Anonymized Documents */}
              {reviewStep === 4 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Step 4: Review Anonymized Documents
                  </h3>
                  {anonymizedDocs.length === 0 ? (
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-5 text-xs text-[#777777]">
                      {selectedCase.redactedDocsCount} approved anonymized documents
                      verified for {selectedCase.anonymizedRef}.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {anonymizedDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-col gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-2.5">
                            <FileText className="mt-0.5 size-4 text-[#315FB8]" />
                            <div>
                              <p className="text-xs font-semibold text-[#171717]">
                                {doc.documentType}
                              </p>
                              <p className="font-mono text-[11px] text-[#777777]">
                                {doc.anonymizedFileName} · v{doc.version} ·{" "}
                                {doc.fileSizeLabel}
                              </p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewDocName(doc.anonymizedFileName)}
                            className="h-8 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                          >
                            <Eye className="mr-1.5 size-3.5" />
                            Inspect Copy
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewDocName && (
                    <div className="rounded-xl border border-[#D4E2FC] bg-[#E6EEFF]/50 p-4 text-xs text-[#315FB8]">
                      <p className="font-semibold">
                        Viewing Approved Copy: {previewDocName}
                      </p>
                      <p className="mt-1">
                        Company names, signatures, and contact details have been
                        redacted by the Master Admin before release.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5: Add Comments & Submit Decision */}
              {reviewStep === 5 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Step 5: Add Comments & Submit Decision
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("approve");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer",
                        selectedDecision === "approve"
                          ? "border-[#237A43] bg-[#DDF3E3] text-[#237A43]"
                          : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                      )}
                    >
                      <CheckCircle2 className="size-4" />
                      Approve Application
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("clarify");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer",
                        selectedDecision === "clarify"
                          ? "border-[#9A6819] bg-[#FFF0D6] text-[#9A6819]"
                          : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                      )}
                    >
                      <MessageSquareMore className="size-4" />
                      Request Clarification
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("reject");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer",
                        selectedDecision === "reject"
                          ? "border-[#B42318] bg-[#FCE8E8] text-[#B42318]"
                          : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                      )}
                    >
                      <XCircle className="size-4" />
                      Reject Application
                    </button>
                  </div>

                  {selectedDecision && (
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#171717]">
                        {selectedDecision === "approve" &&
                          "Optional notes before confirming approval:"}
                        {selectedDecision === "clarify" &&
                          "Explain clearly what the applicant must update or upload (Required):"}
                        {selectedDecision === "reject" &&
                          "Provide the reason for rejecting this application (Required):"}
                      </p>

                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          selectedDecision === "approve"
                            ? "Optional review notes..."
                            : "Write a clear explanation in plain language..."
                        }
                        className="min-h-24 rounded-xl border-[#E8E8E6] bg-white text-xs"
                      />

                      {decisionError && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#B42318]">
                          <AlertCircle className="size-3.5" />
                          {decisionError}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setSelectedDecision(null)}
                          className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          onClick={handleSubmitDecision}
                          className={cn(
                            "h-9 rounded-xl text-xs font-medium text-white cursor-pointer",
                            selectedDecision === "approve" &&
                              "bg-[#237A43] hover:bg-[#1C6436]",
                            selectedDecision === "clarify" &&
                              "bg-[#9A6819] hover:bg-[#7F5512]",
                            selectedDecision === "reject" &&
                              "bg-[#B42318] hover:bg-[#931C13]"
                          )}
                        >
                          {selectedDecision === "approve"
                            ? "Confirm Approval"
                            : selectedDecision === "clarify"
                              ? "Send Clarification Request"
                              : "Confirm Rejection"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Guided Review Footer Navigation */}
          {!completedDecision && (
            <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={reviewStep === 1}
                onClick={() => setReviewStep((prev) => Math.max(1, prev - 1))}
                className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
              >
                <ArrowLeft className="mr-1.5 size-3.5" />
                Back
              </Button>
              {reviewStep < 5 && (
                <Button
                  type="button"
                  onClick={() => setReviewStep((prev) => Math.min(5, prev + 1))}
                  className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
                >
                  Continue
                  <ArrowRight className="ml-1.5 size-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      <DataTable
        title="Assigned Applications"
        subtitle="Vendor identities are hidden across every record"
        data={scopedCases}
        columns={getVerificationCaseColumns()}
        searchPlaceholder="Search application ID or reference code..."
      />
    </div>
  );
}
