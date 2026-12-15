"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileText,
  GraduationCap,
  Lock,
  MessageSquareMore,
  XCircle,
} from "lucide-react";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import {
  DocumentViewerDialog,
  type PreviewableDocument,
} from "@/components/common/document-viewer-dialog";
import { PageHeader } from "@/components/common/page-header";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { getVerificationCaseColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDateShort } from "@/lib/utils/format";
import type { AnonymizedVerificationCase, ApplicationStatus } from "@/types/crm";
import { cn } from "cn";

export function VerificationQueueView({
  title,
  filterStatus,
  showDecisionWorkbench = false,
}: {
  title: string;
  description?: string;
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
  const [comment, setComment] = useState("");
  const [selectedDecision, setSelectedDecision] = useState<
    "approve" | "clarify" | "reject" | null
  >(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [completedDecision, setCompletedDecision] = useState<{
    caseId: string;
    anonRef: string;
    outcome: string;
  } | null>(null);
  const [previewDoc, setPreviewDoc] = useState<PreviewableDocument | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedCase = params.get("case");
    if (
      requestedCase &&
      scopedCases.some((item) => item.applicationId === requestedCase)
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedCaseId(requestedCase);
    }
  }, [scopedCases]);

  const selectedCase: AnonymizedVerificationCase | null =
    scopedCases.find((c) => c.applicationId === selectedCaseId) ??
    scopedCases[0] ??
    null;

  function selectCase(caseId: string) {
    setSelectedCaseId(caseId);
    setSelectedDecision(null);
    setDecisionError(null);
    setCompletedDecision(null);
  }

  function handleSubmitDecision() {
    if (!selectedCase || !selectedDecision) return;

    if (
      (selectedDecision === "clarify" || selectedDecision === "reject") &&
      comment.trim().length < 6
    ) {
      setDecisionError(
        selectedDecision === "clarify"
          ? "Enter what needs to be clarified."
          : "Enter a reason for rejection."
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
    });
    setComment("");
    setSelectedDecision(null);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        confidentialityNote="Vendor identities hidden"
      />

      {showDecisionWorkbench && selectedCase ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Clean Anonymized Queue List */}
          <div className="crm-card overflow-hidden rounded-xl bg-white lg:col-span-4 self-start">
            <div className="border-b border-[#E8EAED] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5F6368]">
                Review Queue ({scopedCases.length})
              </p>
            </div>
            <div className="divide-y divide-[#F1F3F4]">
              {scopedCases.map((item) => {
                const active = selectedCase.applicationId === item.applicationId;
                return (
                  <button
                    key={item.applicationId}
                    type="button"
                    onClick={() => selectCase(item.applicationId)}
                    className={cn(
                      "w-full px-4 py-3.5 text-left transition-colors cursor-pointer",
                      active ? "bg-[#E8F0FE]/70" : "hover:bg-[#F8F9FA]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold",
                          active ? "text-[#1967D2]" : "text-[#1F1F1F]"
                        )}
                      >
                        {item.applicationId}
                      </span>
                      <ApplicationStatusBadge status={item.status} />
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-[#1F1F1F]">
                      {item.applicationScope}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5F6368]">
                      {item.anonymizedRef} · {formatDateShort(item.updatedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Clean Single-Surface Review Panel */}
          <div className="crm-card rounded-xl bg-white p-5 sm:p-6 space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8EAED] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#1967D2]">
                    {selectedCase.applicationId}
                  </span>
                  <NeutralToneBadge label={selectedCase.anonymizedRef} />
                  <ApplicationStatusBadge status={selectedCase.status} />
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-[#1F1F1F]">
                  {selectedCase.applicationScope}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-medium text-[#1967D2]">
                <Lock className="size-3" />
                Identity Hidden
              </span>
            </div>

            {completedDecision ? (
              <div className="rounded-xl border border-[#CEEAD6] bg-[#E6F4EA] p-4 flex items-center gap-3">
                <CheckCircle2 className="size-5 text-[#137333] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-[#1F1F1F]">
                    {completedDecision.outcome} — {completedDecision.caseId}
                  </p>
                  <p className="text-[#137333]">
                    Decision recorded and notification sent without disclosing reviewer identity.
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F3F4] space-y-5">
                {/* 1. Anonymized Summary */}
                <div className="pb-5 space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                    Case Summary &amp; Payout Verification
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 text-xs">
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Type</p>
                      <p className="mt-0.5 font-semibold text-[#1F1F1F]">
                        {selectedCase.applicationType}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Region</p>
                      <p className="mt-0.5 font-medium text-[#1F1F1F]">
                        {selectedCase.regionTier}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Version</p>
                      <p className="mt-0.5 font-mono font-medium text-[#1F1F1F]">
                        v{selectedCase.currentVersion}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Submitted</p>
                      <p className="mt-0.5 font-medium text-[#1F1F1F]">
                        {formatDateShort(
                          selectedCase.submittedAt ?? selectedCase.updatedAt
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Masked Account</p>
                      <p className="mt-0.5 font-mono font-medium text-[#1F1F1F]">
                        {selectedCase.anonymizedPayoutSummary.maskedAccountLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5F6368]">Currency</p>
                      <p className="mt-0.5 font-medium text-[#1F1F1F]">
                        {selectedCase.anonymizedPayoutSummary.currency}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[11px] text-[#5F6368]">Tax &amp; Payout Status</p>
                      <p className="mt-0.5 font-semibold text-[#137333]">
                        {selectedCase.anonymizedPayoutSummary.taxStatusLabel}
                      </p>
                    </div>
                  </div>

                  {selectedCase.anonymizedAcademicSummary && (
                    <div className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5 text-xs grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#1F1F1F] sm:col-span-2">
                        <GraduationCap className="size-3.5 text-[#1967D2]" />
                        {selectedCase.anonymizedAcademicSummary.program}
                      </div>
                      <div>
                        <span className="text-[#5F6368]">Qualification: </span>
                        <span className="font-medium text-[#1F1F1F]">
                          {selectedCase.anonymizedAcademicSummary.previousQualification}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5F6368]">Marksheet Score: </span>
                        <span className="font-semibold text-[#137333]">
                          {selectedCase.anonymizedAcademicSummary.marksheetResult}
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedCase.anonymizedEntitySummary && (
                    <div className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5 text-xs grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div>
                        <span className="text-[#5F6368]">Type: </span>
                        <span className="font-medium text-[#1F1F1F]">
                          {selectedCase.anonymizedEntitySummary.businessType}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5F6368]">Region: </span>
                        <span className="font-medium text-[#1F1F1F]">
                          {selectedCase.anonymizedEntitySummary.region}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5F6368]">Scale: </span>
                        <span className="font-medium text-[#1F1F1F]">
                          {selectedCase.anonymizedEntitySummary.tierOrTurnover}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Redacted Documents */}
                <div className="pt-4 pb-4 space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                    Redacted Verification Copies ({selectedCase.anonymizedDocuments.length})
                  </p>
                  <div className="divide-y divide-[#F1F3F4]">
                    {selectedCase.anonymizedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <FileText className="size-4 shrink-0 text-[#1967D2]" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#1F1F1F]">
                              {doc.label}
                            </p>
                            <p className="text-[11px] text-[#5F6368]">
                              {doc.anonymizedFileName} · v{doc.version} · {doc.fileSizeLabel}
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setPreviewDoc({
                              label: doc.label,
                              fileName: doc.anonymizedFileName,
                              version: doc.version,
                              fileSizeLabel: doc.fileSizeLabel,
                              uploadedAt: doc.uploadedAt,
                              previewSummary: doc.previewSummary,
                              isAnonymized: true,
                            })
                          }
                          className="h-8 shrink-0 rounded-full border-[#DADCE0] bg-white px-3 text-xs cursor-pointer"
                        >
                          <Eye className="mr-1 size-3" />
                          View
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Decision Controls */}
                <div className="pt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("approve");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "h-9 rounded-full px-4 text-xs font-semibold cursor-pointer",
                        selectedDecision === "approve"
                          ? "bg-[#137333] text-white"
                          : "bg-[#E6F4EA] text-[#137333] hover:bg-[#CEEAD6]"
                      )}
                    >
                      <CheckCircle2 className="mr-1.5 size-3.5" />
                      Approve
                    </Button>

                    <Button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("clarify");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "h-9 rounded-full px-4 text-xs font-semibold cursor-pointer",
                        selectedDecision === "clarify"
                          ? "bg-[#B06000] text-white"
                          : "bg-[#FEF7E0] text-[#B06000] hover:bg-[#FEEFC3]"
                      )}
                    >
                      <MessageSquareMore className="mr-1.5 size-3.5" />
                      Request Clarification
                    </Button>

                    <Button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("reject");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "h-9 rounded-full px-4 text-xs font-semibold cursor-pointer",
                        selectedDecision === "reject"
                          ? "bg-[#C5221F] text-white"
                          : "bg-[#FCE8E6] text-[#C5221F] hover:bg-[#FAD2CF]"
                      )}
                    >
                      <XCircle className="mr-1.5 size-3.5" />
                      Reject
                    </Button>
                  </div>

                  {selectedDecision && (
                    <div className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5 space-y-2.5">
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          selectedDecision === "approve"
                            ? "Optional approval note..."
                            : selectedDecision === "clarify"
                              ? "What needs to be clarified or uploaded? (Required)"
                              : "Reason for rejection (Required)"
                        }
                        className="min-h-16 rounded-xl border-[#E8EAED] bg-white text-xs"
                      />
                      {decisionError && (
                        <p className="inline-flex items-center gap-1 text-xs text-[#C5221F]">
                          <AlertCircle className="size-3.5" />
                          {decisionError}
                        </p>
                      )}
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDecision(null)}
                          className="h-8 rounded-full border-[#DADCE0] bg-white px-3.5 text-xs cursor-pointer"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSubmitDecision}
                          className="h-8 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC] cursor-pointer"
                        >
                          {selectedDecision === "approve"
                            ? "Confirm Approval"
                            : selectedDecision === "clarify"
                              ? "Send Clarification"
                              : "Confirm Rejection"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <DataTable
          title={title}
          data={scopedCases}
          columns={getVerificationCaseColumns()}
          searchPlaceholder="Search case ID or anonymized ref..."
        />
      )}

      <DocumentViewerDialog
        doc={previewDoc}
        open={previewDoc !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPreviewDoc(null);
        }}
      />
    </div>
  );
}
