"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Eye,
  FileText,
  GraduationCap,
  Lock,
  MessageSquareMore,
  XCircle,
} from "lucide-react";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import { ApplicationTypeIcon } from "@/components/common/application-tracker";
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
          {/* Left: Compact Queue Cards */}
          <div className="space-y-2.5 lg:col-span-4">
            <p className="px-1 text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Queue ({scopedCases.length})
            </p>
            <div className="space-y-2">
              {scopedCases.map((item) => {
                const active = selectedCase.applicationId === item.applicationId;
                return (
                  <button
                    key={item.applicationId}
                    type="button"
                    onClick={() => selectCase(item.applicationId)}
                    className={cn(
                      "w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                      active
                        ? "border-[#171717] bg-white shadow-sm"
                        : "border-[#E8E8E6] bg-white/70 hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#171717]">
                        <ApplicationTypeIcon type={item.applicationType} />
                        {item.applicationId}
                      </span>
                      <ApplicationStatusBadge status={item.status} />
                    </div>
                    <p className="mt-1.5 truncate text-xs font-medium text-[#171717]">
                      {item.applicationScope}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#777777]">
                      <span>{item.anonymizedRef}</span>
                      <span>{formatDateShort(item.updatedAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: 1-Page Visual Review Card */}
          <div className="crm-card rounded-2xl p-5 sm:p-6 space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8E8E6] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#171717]">
                    {selectedCase.applicationId}
                  </span>
                  <NeutralToneBadge label={selectedCase.anonymizedRef} />
                  <ApplicationStatusBadge status={selectedCase.status} />
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-[#171717]">
                  {selectedCase.applicationScope}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EEFF] px-2.5 py-1 text-[11px] font-medium text-[#315FB8]">
                <Lock className="size-3" />
                Identity Hidden
              </span>
            </div>

            {completedDecision ? (
              <div className="rounded-2xl border border-[#BEE5C9] bg-[#DDF3E3]/70 p-5 flex items-center gap-3">
                <CheckCircle2 className="size-5 text-[#237A43] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-[#171717]">
                    {completedDecision.outcome} — {completedDecision.caseId}
                  </p>
                  <p className="text-[#237A43]">
                    Sent to applicant and saved to Master Admin.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* 1. Info & Score */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Info &amp; Score
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Type</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        {selectedCase.applicationType}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Region</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        {selectedCase.regionTier}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Version</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        v{selectedCase.currentVersion}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Submitted</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                        {formatDateShort(
                          selectedCase.submittedAt ?? selectedCase.updatedAt
                        )}
                      </p>
                    </div>
                  </div>

                  {selectedCase.anonymizedAcademicSummary && (
                    <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 text-xs sm:grid-cols-2">
                      <div className="flex items-center gap-1.5 font-semibold text-[#171717] sm:col-span-2">
                        <GraduationCap className="size-3.5 text-[#315FB8]" />
                        {selectedCase.anonymizedAcademicSummary.program}
                      </div>
                      <div>
                        <span className="text-[#777777]">Qualification: </span>
                        <span className="font-medium text-[#171717]">
                          {selectedCase.anonymizedAcademicSummary.previousQualification}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777777]">Marksheet Score: </span>
                        <span className="font-semibold text-[#237A43]">
                          {selectedCase.anonymizedAcademicSummary.marksheetResult}
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedCase.anonymizedEntitySummary && (
                    <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-[#777777]">Type: </span>
                        <span className="font-medium text-[#171717]">
                          {selectedCase.anonymizedEntitySummary.businessType}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777777]">Country/Region: </span>
                        <span className="font-medium text-[#171717]">
                          {selectedCase.anonymizedEntitySummary.region}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#777777]">Scale: </span>
                        <span className="font-medium text-[#171717]">
                          {selectedCase.anonymizedEntitySummary.tierOrTurnover}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Masked Bank */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Masked Bank
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="flex items-center gap-2.5 rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <CreditCard className="size-4 text-[#777777]" />
                      <div>
                        <p className="text-[10px] text-[#777777]">Account</p>
                        <p className="font-mono text-xs font-semibold text-[#171717]">
                          {selectedCase.anonymizedPayoutSummary.maskedAccountLabel}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Currency</p>
                      <p className="text-xs font-semibold text-[#171717]">
                        {selectedCase.anonymizedPayoutSummary.currency}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F7F7F5] px-3 py-2.5">
                      <p className="text-[10px] text-[#777777]">Tax &amp; Payout</p>
                      <p className="text-xs font-semibold text-[#237A43]">
                        {selectedCase.anonymizedPayoutSummary.taxStatusLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Files — every document can be opened in DocumentViewerDialog */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Files ({selectedCase.anonymizedDocuments.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {selectedCase.anonymizedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] px-3 py-2.5"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <FileText className="size-4 shrink-0 text-[#315FB8]" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#171717]">
                              {doc.label}
                            </p>
                            <p className="text-[10px] text-[#777777]">
                              v{doc.version} · {doc.fileSizeLabel}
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
                          className="h-7 shrink-0 rounded-lg border-[#E8E8E6] bg-white px-2.5 text-[11px] cursor-pointer"
                        >
                          <Eye className="mr-1 size-3" />
                          Open
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decision Bar */}
                <div className="border-t border-[#E8E8E6] pt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      type="button"
                      onClick={() => {
                        setSelectedDecision("approve");
                        setDecisionError(null);
                      }}
                      className={cn(
                        "h-9 rounded-xl text-xs font-semibold cursor-pointer",
                        selectedDecision === "approve"
                          ? "bg-[#237A43] text-white"
                          : "bg-[#DDF3E3] text-[#237A43] hover:bg-[#CBEBD3]"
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
                        "h-9 rounded-xl text-xs font-semibold cursor-pointer",
                        selectedDecision === "clarify"
                          ? "bg-[#9A6819] text-white"
                          : "bg-[#FFF0D6] text-[#9A6819] hover:bg-[#FFE3B3]"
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
                        "h-9 rounded-xl text-xs font-semibold cursor-pointer",
                        selectedDecision === "reject"
                          ? "bg-[#B42318] text-white"
                          : "bg-[#FCE8E8] text-[#B42318] hover:bg-[#F9D4D4]"
                      )}
                    >
                      <XCircle className="mr-1.5 size-3.5" />
                      Reject
                    </Button>
                  </div>

                  {selectedDecision && (
                    <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-3.5 space-y-2.5">
                      <Textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          selectedDecision === "approve"
                            ? "Optional note..."
                            : selectedDecision === "clarify"
                              ? "What needs to be fixed or uploaded? (Required)"
                              : "Reason for rejection (Required)"
                        }
                        className="min-h-16 rounded-xl border-[#E8E8E6] bg-white text-xs"
                      />
                      {decisionError && (
                        <p className="inline-flex items-center gap-1 text-xs text-[#B42318]">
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
                          className="h-8 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSubmitDecision}
                          className="h-8 rounded-xl bg-[#171717] text-xs font-medium text-white cursor-pointer"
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
              </>
            )}
          </div>
        </div>
      ) : (
        <DataTable
          title={title}
          data={scopedCases}
          columns={getVerificationCaseColumns()}
          searchPlaceholder="Search ID..."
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
