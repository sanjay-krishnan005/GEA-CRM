"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileUp,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CrmStudentApplication } from "@/features/crm-store/crm-types";
import { CrmDocumentPreviewButton } from "@/components/common/crm-document-preview";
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

const OFFER_BADGE: Record<string, string> = {
  Pending: "bg-[#FEF3C7] text-[#78350F]",
  "Conditional Offer": "bg-[#FEF3C7] text-[#92400E]",
  "Unconditional Offer": "bg-[#DCFCE7] text-[#166534]",
  "More Docs Requested": "bg-[#FFEDD5] text-[#9A3412]",
  Rejected: "bg-[#FEE2E2] text-[#991B1B]",
};

export function UniversityApplicationsPortal() {
  const { applications, issueUniversityDecision } = useCrmStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const visibleApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications
      .filter((a) => a.status !== "Draft")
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Application Review
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Evaluate student academics, IELTS scores, and verified documents to issue Conditional/Unconditional Offers, request documents, or reject.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.05)] grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#475569]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Student App ID, applicant name, or program..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            aria-label="Filter by decision"
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
          >
            <option value="all">All Decisions</option>
            <option value="Pending">Awaiting Decision</option>
            <option value="Conditional Offer">Conditional Offer</option>
            <option value="Unconditional Offer">Unconditional Offer</option>
            <option value="More Docs Requested">More Docs Requested</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Received Applications ({visibleApps.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Student App ID</th>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">Program &amp; Intake</th>
                <th className="px-4 py-3.5">Academics / English</th>
                <th className="px-4 py-3.5">Offer Status</th>
                <th className="px-4 py-3.5 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {visibleApps.map((app) => {
                const offerLabel = app.offerStatus ?? "Pending";
                return (
                  <tr key={app.id} className="hover:bg-[#FFFBEB]/40">
                    <td className="px-4 py-3.5 font-mono font-bold text-[#92400E] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.nationality} · Passport {app.passportNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {app.programName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.studyLevel} · {app.targetIntake}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0F172A]">
                        {app.marksScore}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.englishTestScore || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          OFFER_BADGE[offerLabel] ??
                            "bg-[#E2E8F0] text-[#1E293B]"
                        )}
                      >
                        {offerLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <UniversityDecisionSheet
                        application={app}
                        onDecision={(payload) => {
                          issueUniversityDecision({
                            applicationId: app.id,
                            ...payload,
                          });
                          setNotice(
                            `Issued "${payload.decision}" for ${app.appRef} (${app.firstName} ${app.lastName}). Offer & Commission Pipeline updated.`
                          );
                        }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
  }) => void;
}) {
  const [open, setOpen] = useState(false);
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

  // Show verified/shared documents first (or all documents if none explicitly flagged yet)
  const permittedDocs = application.documents.some((d) => d.sharedWithUniversity)
    ? application.documents.filter((d) => d.sharedWithUniversity)
    : application.documents;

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
        className="flex w-[94vw] sm:w-[58vw] lg:w-[54vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-md bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#78350F]">
              {application.appRef}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                OFFER_BADGE[application.offerStatus ?? "Pending"]
              )}
            >
              {application.offerStatus ?? "Pending"}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#475569]">
            {application.studyLevel} · {application.programName} ({application.targetIntake})
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs">
          {/* Student Academics & IELTS (Confidential: Vendor identity hidden from University) */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
            <div>
              <p className="text-[#475569]">Nationality</p>
              <p className="font-semibold text-[#0F172A]">
                {application.nationality}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Passport Number</p>
              <p className="font-mono font-bold text-[#0F172A]">
                {application.passportNumber}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Prior Qualification</p>
              <p className="font-semibold text-[#0F172A]">
                {application.highestQualification} ({application.yearOfPassing})
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Scores / English</p>
              <p className="font-semibold text-[#0F172A]">
                {application.marksScore} · {application.englishTestScore || "—"}
              </p>
            </div>
            {application.ieltsDetails && (
              <div className="col-span-2 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] p-3">
                <p className="font-bold text-[#78350F]">
                  IELTS ({application.ieltsDetails.testVariant}) — Overall{" "}
                  {application.ieltsDetails.overallBand} · TRF:{" "}
                  {application.ieltsDetails.trfNumber || "—"}
                </p>
                <p className="mt-1 text-[#334155]">
                  L: {application.ieltsDetails.listening} · R:{" "}
                  {application.ieltsDetails.reading} · W:{" "}
                  {application.ieltsDetails.writing} · S:{" "}
                  {application.ieltsDetails.speaking}
                </p>
              </div>
            )}
          </div>

          {/* Documents: View in CRM + Google Drive */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[#0F172A]">
                Verified Student Documents ({permittedDocs.length})
              </h3>
              <a
                href={application.referenceLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E]"
              >
                Open Google Drive
                <ExternalLink className="size-3.5" />
              </a>
            </div>
            <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#CBD5E1]">
              {permittedDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                    <p className="text-[#475569]">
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

          {/* University Actions Panel (matching client architecture diagram) */}
          <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB]/60 p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#78350F]">
              Admissions Decision Actions
            </h3>

            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Offer Conditions / Decision Notes
              </label>
              <Textarea
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="e.g. Subject to final transcript verification and registration deposit payment..."
                rows={2}
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Internal University Notes / Remarks
              </label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Admissions committee comment..."
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Attach Offer Letter PDF (Optional)
              </label>
              <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#94A3B8] bg-white px-3 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer">
                <FileUp className="size-3.5 text-[#B45309]" />
                {offerFileName || "Upload Offer Letter PDF"}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setOfferFileName(f.name);
                      setOfferFileUrl(URL.createObjectURL(f));
                    }
                  }}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
              <Button
                type="button"
                onClick={() => {
                  onDecision({
                    decision: "Conditional Offer",
                    notes,
                    conditions,
                    offerLetterName: offerFileName,
                    offerLetterUrl: offerFileUrl,
                  });
                  setOpen(false);
                }}
                className="h-9 rounded-lg bg-[#D97706] text-xs font-semibold text-white hover:bg-[#B45309] cursor-pointer"
              >
                <Award className="mr-1.5 size-3.5" />
                Issue Conditional Offer
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onDecision({
                    decision: "Unconditional Offer",
                    notes,
                    conditions,
                    offerLetterName: offerFileName,
                    offerLetterUrl: offerFileUrl,
                  });
                  setOpen(false);
                }}
                className="h-9 rounded-lg bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
              >
                <CheckCircle2 className="mr-1.5 size-3.5" />
                Issue Unconditional Offer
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
                className="h-9 rounded-lg border-[#CBD5E1] bg-white text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <RotateCcw className="mr-1.5 size-3.5 text-[#D97706]" />
                Request More Documents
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
                Reject Application
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
