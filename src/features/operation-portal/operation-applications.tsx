"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  RotateCcw,
  Search,
  Send,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type {
  CrmStudentApplication,
  StudentAppStatus,
} from "@/features/crm-store/crm-types";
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
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STATUS_BADGE: Record<StudentAppStatus, string> = {
  "Pending Verification": "bg-[#CCFBF1] text-[#134E4A]",
  "Resubmit Requested": "bg-[#FEF3C7] text-[#92400E]",
  "Verified by GEA-SK": "bg-[#DCFCE7] text-[#166534]",
  "Approved Offers": "bg-[#DCFCE7] text-[#14532D]",
  Rejected: "bg-[#FEE2E2] text-[#991B1B]",
  Draft: "bg-[#E2E8F0] text-[#334155]",
};

export function OperationApplicationsPortal() {
  const {
    applications,
    updateApplicationStage,
    updateDocumentVerification,
    sendMailWithCopy,
  } = useCrmStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((a) => {
      const matchesSearch =
        !q ||
        a.appRef.toLowerCase().includes(q) ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.universityName.toLowerCase().includes(q) ||
        a.vendorName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchQuery, statusFilter]);

  function handleForwardToUniversity(app: CrmStudentApplication) {
    for (const d of app.documents) {
      updateDocumentVerification(app.id, d.id, {
        verifiedByOps: true,
        sharedWithUniversity: true,
      });
    }
    updateApplicationStage(app.id, {
      status: "Verified by GEA-SK",
      workflowStage: "University",
    });
    sendMailWithCopy({
      applicationId: app.id,
      appRef: app.appRef,
      fromRole: "Operation",
      fromEmail: "operations@gea-sk.com",
      toRole: "University",
      toEmail: "admissions@partner-university.edu",
      subject: `[${app.appRef}] Verified Dossier Forwarded — ${app.firstName} ${app.lastName}`,
      bodyPreview: `Operations verified all documents and forwarded ${app.programName} application to ${app.universityName}.`,
      ccCentral: true,
    });
    setNotice(
      `Application ${app.appRef} verified and forwarded to ${app.universityName} (Mail Track Auto-CC logged).`
    );
  }

  function handleRequestResubmit(app: CrmStudentApplication, reason: string) {
    updateApplicationStage(app.id, {
      status: "Resubmit Requested",
      workflowStage: "Vendor",
    });
    sendMailWithCopy({
      applicationId: app.id,
      appRef: app.appRef,
      fromRole: "Operation",
      fromEmail: "operations@gea-sk.com",
      toRole: "Vendor",
      toEmail: "infofewwel@gmail.com",
      subject: `[${app.appRef}] Action Required — Resubmission Requested`,
      bodyPreview: reason || "Please update the requested student details/documents.",
      ccCentral: true,
    });
    setNotice(
      `Resubmission requested on ${app.appRef} and emailed to ${app.vendorName}.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Application Management
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Verify student profiles, IELTS scores, and documents before forwarding dossiers to Universities.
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
            placeholder="Search App ID, student name, vendor, or university..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
          >
            <option value="all">All Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Resubmit Requested">Resubmit Requested</option>
            <option value="Verified by GEA-SK">Verified by GEA-SK</option>
            <option value="Approved Offers">Approved Offers</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Applications Queue ({filtered.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Student App ID</th>
                <th className="px-4 py-3.5">Applicant</th>
                <th className="px-4 py-3.5">Partner</th>
                <th className="px-4 py-3.5">University &amp; Program</th>
                <th className="px-4 py-3.5">Workflow Stage</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-[#F0FDFA]/40">
                  <td className="px-4 py-3.5 font-mono font-bold text-[#115E59] whitespace-nowrap">
                    {app.appRef}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {app.passportNumber} · {formatDateShort(app.updatedAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#0F172A]">
                      {app.vendorName}
                    </p>
                    <p className="font-mono text-xs text-[#475569]">
                      {app.partnerCode}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {app.universityName}
                    </p>
                    <p className="text-xs text-[#475569]">{app.programName}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 text-xs font-semibold text-[#115E59]">
                      {app.workflowStage}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        STATUS_BADGE[app.status]
                      )}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <OperationReviewSheet
                      application={app}
                      onForward={() => handleForwardToUniversity(app)}
                      onResubmit={(reason) => handleRequestResubmit(app, reason)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function OperationReviewSheet({
  application,
  onForward,
  onResubmit,
}: {
  application: CrmStudentApplication;
  onForward: () => void;
  onResubmit: (reason: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        Review
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[58vw] lg:w-[52vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-md bg-[#CCFBF1] px-2.5 py-0.5 font-mono text-xs font-bold text-[#134E4A]">
              {application.appRef}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                STATUS_BADGE[application.status]
              )}
            >
              {application.status}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#475569]">
            {application.vendorName} → {application.universityName} ({application.programName})
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs">
          {/* Student Summary */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
            <div>
              <p className="text-[#475569]">Passport</p>
              <p className="font-mono font-bold text-[#0F172A]">
                {application.passportNumber}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Academic Marks</p>
              <p className="font-semibold text-[#0F172A]">
                {application.marksScore}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">English Proficiency</p>
              <p className="font-semibold text-[#0F172A]">
                {application.englishTestScore || "—"}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Intake</p>
              <p className="font-semibold text-[#0F172A]">
                {application.targetIntake}
              </p>
            </div>
          </div>

          {/* Documents with View in CRM + Google Drive */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[#0F172A]">
                Single-Entry Documents ({application.documents.length})
              </h3>
              <a
                href={application.referenceLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                Open Google Drive
                <ExternalLink className="size-3.5" />
              </a>
            </div>
            <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#CBD5E1]">
              {application.documents.map((doc) => (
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
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                        doc.verifiedByOps
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEF3C7] text-[#92400E]"
                      )}
                    >
                      {doc.verifiedByOps ? "Verified" : "Unchecked"}
                    </span>
                    <CrmDocumentPreviewButton
                      doc={doc}
                      studentName={`${application.firstName} ${application.lastName}`}
                      appRef={application.appRef}
                      driveFolderUrl={application.referenceLink}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Operations Decision Panel */}
          <div className="rounded-xl border border-[#5EEAD4] bg-[#F0FDFA] p-4 space-y-3">
            <p className="font-bold text-[#134E4A]">
              Operations Verification Decision
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => {
                  onForward();
                  setOpen(false);
                }}
                className="h-9 rounded-lg bg-[#16A34A] px-4 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
                Verify &amp; Forward to University
              </Button>
            </div>
            <div className="border-t border-[#99F6E4] pt-3 space-y-2">
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional resubmission note for Vendor..."
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onResubmit(reason);
                  setOpen(false);
                }}
                className="h-8 rounded-lg border-[#FCD34D] bg-[#FFFBEB] px-3 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
              >
                <RotateCcw className="mr-1.5 size-3.5" />
                Request Resubmission from Vendor
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
