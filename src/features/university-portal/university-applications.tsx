"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FileUp,
  FolderOpen,
  GraduationCap,
  RotateCcw,
  Search,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CrmStudentApplication } from "@/features/crm-store/crm-types";
import { uploadCrmFile } from "@/lib/supabase/upload-file";
import { isUniversityVisibleApplication } from "@/features/university-portal/university-visibility";
import { CrmDocumentPreviewButton } from "@/components/common/crm-document-preview";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

const OFFER_BADGE: Record<string, { label: string; cls: string }> = {
  Pending: { label: "Needs Decision", cls: "bg-[#FEF3C7] text-[#78350F]" },
  "Conditional Offer": {
    label: "Conditional Offer",
    cls: "bg-[#FEF3C7] text-[#92400E]",
  },
  "Unconditional Offer": {
    label: "Unconditional Offer",
    cls: "bg-[#DCFCE7] text-[#166534]",
  },
  "More Docs Requested": {
    label: "Docs Requested",
    cls: "bg-[#FFEDD5] text-[#9A3412]",
  },
  Rejected: { label: "Rejected", cls: "bg-[#FEE2E2] text-[#991B1B]" },
};

export function UniversityApplicationsPortal() {
  const { applications, issueUniversityDecision } = useCrmStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [notice, setNotice] = useState<string | null>(null);

  const visibleApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications
      .filter(isUniversityVisibleApplication)
      .filter((a) => {
        const matchesSearch =
          !q ||
          a.appRef.toLowerCase().includes(q) ||
          `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
          a.programName.toLowerCase().includes(q);
        const offerState = a.offerStatus ?? "Pending";
        const matchesFilter =
          filterMode === "all" || offerState === filterMode;
        return matchesSearch && matchesFilter;
      });
  }, [applications, searchQuery, filterMode]);

  const { slice: pagedApps, safePage } = paginateItems(
    visibleApps,
    page,
    pageSize
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Application Review
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Inspect verified student files and documents, release offer letters, or request supporting files.
          </p>
        </div>
        <span className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#374151] self-start sm:self-center tabular-nums">
          {visibleApps.length} Application{visibleApps.length === 1 ? "" : "s"}
        </span>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Student ID, applicant name, or program..."
            className="h-10 pl-10 text-sm"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            aria-label="Filter by decision"
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
          >
            <option value="all">All Decisions</option>
            <option value="Pending">Needs Decision</option>
            <option value="Conditional Offer">Conditional Offer</option>
            <option value="Unconditional Offer">Unconditional Offer</option>
            <option value="More Docs Requested">Docs Requested</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Application ID</th>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Program &amp; Intake</th>
                <th className="px-4 py-3.5">Academics / English</th>
                <th className="px-4 py-3.5">Decision Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No verified applications match your filter yet.
                  </td>
                </tr>
              ) : (
                pagedApps.map((app) => {
                  const offerKey = app.offerStatus ?? "Pending";
                  const badge = OFFER_BADGE[offerKey] ?? {
                    label: offerKey,
                    cls: "bg-[#E2E8F0] text-[#1E293B]",
                  };
                  return (
                    <tr key={app.id} className="hover:bg-[#FFFBEB]/50">
                      <td className="px-4 py-4 font-mono text-xs font-bold text-[#92400E] whitespace-nowrap">
                        {app.appRef}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#0F172A]">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {app.nationality} · Passport {app.passportNumber}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#0F172A]">
                          {app.programName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {app.studyLevel} · {app.targetIntake}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-[#0F172A]">
                          {app.marksScore}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {app.englishTestScore || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            badge.cls
                          )}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <UniversityDecisionSheet
                          application={app}
                          onDecision={(payload) => {
                            issueUniversityDecision({
                              applicationId: app.id,
                              ...payload,
                            });
                            setNotice(
                              `Saved "${payload.decision}" decision for ${app.appRef} (${app.firstName} ${app.lastName}).`
                            );
                          }}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalItems={visibleApps.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
}

function UniversityDecisionSheet({
  application,
  onDecision,
}: {
  application: CrmStudentApplication;
  onDecision: (payload: {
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
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"details" | "documents" | "decision">(
    "details"
  );
  const [notes, setNotes] = useState(application.universityNotes ?? "");
  const [conditions, setConditions] = useState(
    application.offerConditions ?? ""
  );
  const [offerFileName, setOfferFileName] = useState(
    application.offerLetterName ?? ""
  );
  const [offerFileUrl, setOfferFileUrl] = useState<string | undefined>(
    application.offerLetterUrl
  );
  const [offerStorageKey, setOfferStorageKey] = useState<string | undefined>(
    undefined
  );
  const [isUploadingOffer, setIsUploadingOffer] = useState(false);
  const [offerUploadError, setOfferUploadError] = useState<string | null>(null);

  // Show verified/shared documents first (fallback to application documents)
  const permittedDocs = application.documents.some((d) => d.sharedWithUniversity)
    ? application.documents.filter((d) => d.sharedWithUniversity)
    : application.documents;

  const badge =
    OFFER_BADGE[application.offerStatus ?? "Pending"] ?? OFFER_BADGE.Pending;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        Review &amp; Decide
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:max-w-3xl bg-white border-l border-[#E5E7EB] p-0 flex flex-col"
      >
        <SheetHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-5 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#78350F]">
              {application.appRef}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                badge.cls
              )}
            >
              {badge.label}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-sm text-[#475569]">
            {application.studyLevel} · {application.programName} (
            {application.targetIntake})
          </SheetDescription>

          {/* 3 Simple Tabs */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              [
                {
                  key: "details",
                  label: "Student & Course",
                  icon: UserCheck,
                },
                {
                  key: "documents",
                  label: `Verified Documents (${permittedDocs.length})`,
                  icon: FileText,
                },
                {
                  key: "decision",
                  label: "Decision & Offer",
                  icon: Award,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    tab === item.key
                      ? "bg-[#B45309] text-white"
                      : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#FFFBEB]"
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </SheetHeader>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          {/* 1. Student & Course (Strictly Confidential: Never displays Partner identity) */}
          {tab === "details" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#B45309]">
                  <UserCheck className="size-4" />
                  Applicant Details
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">Full Name</p>
                    <p className="font-semibold text-[#0F172A]">
                      {application.firstName} {application.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Passport Number</p>
                    <p className="font-mono font-semibold text-[#0F172A]">
                      {application.passportNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">
                      Date of Birth &amp; Gender
                    </p>
                    <p className="font-medium text-[#0F172A]">
                      {application.dateOfBirth} · {application.gender}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Nationality</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.nationality}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#B45309]">
                  <GraduationCap className="size-4" />
                  Academic &amp; English Scores
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">Qualification</p>
                    <p className="font-semibold text-[#0F172A]">
                      {application.highestQualification} (
                      {application.fieldMajor})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">
                      Institution &amp; Result
                    </p>
                    <p className="font-medium text-[#0F172A]">
                      {application.institutionName} ({application.yearOfPassing})
                      · {application.marksScore}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#64748B]">English Test</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.englishTestType || "Not Specified"}{" "}
                      {application.englishTestScore
                        ? `· ${application.englishTestScore}`
                        : ""}
                    </p>
                    {application.ieltsDetails && (
                      <div className="mt-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs">
                        <p className="font-bold text-[#78350F]">
                          IELTS ({application.ieltsDetails.testVariant}) —
                          Overall {application.ieltsDetails.overallBand} · TRF:{" "}
                          {application.ieltsDetails.trfNumber || "—"}
                        </p>
                        <p className="mt-1 text-[#334155]">
                          Listening: {application.ieltsDetails.listening} ·
                          Reading: {application.ieltsDetails.reading} · Writing:{" "}
                          {application.ieltsDetails.writing} · Speaking:{" "}
                          {application.ieltsDetails.speaking}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#B45309]">
                  <Building2 className="size-4" />
                  Applied Program &amp; Intake
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">Program</p>
                    <p className="font-semibold text-[#0F172A]">
                      {application.programName} ({application.studyLevel})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Target Intake</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.targetIntake}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Verified Student Documents */}
          {tab === "documents" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#475569]">
                  Verified documents cleared by GEA Operations.
                </p>
                <a
                  href={application.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
                >
                  <FolderOpen className="size-3.5" />
                  Open Google Drive
                  <ExternalLink className="size-3" />
                </a>
              </div>

              <div className="space-y-2.5">
                {permittedDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                      <p className="font-mono text-xs text-[#64748B]">
                        {doc.fileName} · {doc.sizeLabel}
                      </p>
                    </div>
                    <CrmDocumentPreviewButton
                      doc={doc}
                      studentName={`${application.firstName} ${application.lastName}`}
                      appRef={application.appRef}
                      driveFolderUrl={application.referenceLink}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Issue Decision & Upload Offer Letter */}
          {tab === "decision" && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/60 p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#78350F]">
                Record Admissions Decision
              </h3>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  Offer Conditions or Document Request Note
                </label>
                <Textarea
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Subject to final degree transcript and registration deposit..."
                  rows={3}
                  className="bg-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  Admissions Committee Remarks (Optional)
                </label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Committee note or scholarship comment..."
                  className="bg-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  Attach Offer Letter PDF (Optional)
                </label>
                <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#0F172A] hover:bg-[#F9FAFB] cursor-pointer">
                  <FileUp className="size-4 text-[#B45309]" />
                  {isUploadingOffer
                    ? "Uploading Offer Letter..."
                    : offerFileName || "Choose Offer Letter PDF"}
                  <input
                    type="file"
                    disabled={isUploadingOffer}
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      setOfferUploadError(null);
                      setIsUploadingOffer(true);
                      try {
                        const up = await uploadCrmFile(
                          f,
                          "offer-letters",
                          application.appRef
                        );
                        if (!up.ok) {
                          setOfferUploadError(
                            up.error || `Failed to upload ${f.name}.`
                          );
                          return;
                        }
                        setOfferFileName(up.fileName);
                        setOfferFileUrl(up.previewUrl);
                        setOfferStorageKey(up.storageKey);
                      } finally {
                        setIsUploadingOffer(false);
                      }
                    }}
                    className="sr-only"
                  />
                </label>
                {offerUploadError && (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {offerUploadError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Clean Action Bar */}
        <div className="border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Button
              type="button"
              disabled={isUploadingOffer}
              onClick={() => {
                onDecision({
                  decision: "Conditional Offer",
                  notes,
                  conditions,
                  offerLetterName: offerFileName,
                  offerLetterUrl: offerFileUrl,
                  offerLetterStorageKey: offerStorageKey,
                });
                setOpen(false);
              }}
              className="h-9 rounded-lg bg-[#D97706] text-xs font-semibold text-white hover:bg-[#B45309] disabled:opacity-60 cursor-pointer"
            >
              <Award className="mr-1.5 size-3.5" />
              Conditional Offer
            </Button>
            <Button
              type="button"
              disabled={isUploadingOffer}
              onClick={() => {
                onDecision({
                  decision: "Unconditional Offer",
                  notes,
                  conditions,
                  offerLetterName: offerFileName,
                  offerLetterUrl: offerFileUrl,
                  offerLetterStorageKey: offerStorageKey,
                });
                setOpen(false);
              }}
              className="h-9 rounded-lg bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803D] disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="mr-1.5 size-3.5" />
              Unconditional Offer
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onDecision({
                  decision: "More Docs Requested",
                  notes,
                  conditions,
                });
                setOpen(false);
              }}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <RotateCcw className="mr-1.5 size-3.5 text-[#D97706]" />
              Request Docs
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onDecision({
                  decision: "Rejected",
                  notes,
                  conditions,
                });
                setOpen(false);
              }}
              className="h-9 rounded-lg border-[#FCA5A5] bg-[#FEF2F2] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
            >
              <XCircle className="mr-1.5 size-3.5" />
              Reject
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
