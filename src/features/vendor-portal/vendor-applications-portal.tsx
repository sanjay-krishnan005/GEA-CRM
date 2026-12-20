"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Mail,
  Plus,
  Search,
  Send,
} from "lucide-react";
import type {
  CrmStudentApplication,
  StudentAppStatus,
  WorkflowStage,
} from "@/features/crm-store/crm-types";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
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

const WORKFLOW_STAGES: WorkflowStage[] = [
  "Vendor",
  "Super Admin & Operation",
  "University",
  "Offer Received",
  "Commission Statement",
  "Review & Settlement",
];

const STATUS_BADGE_CLASS: Record<StudentAppStatus, string> = {
  "Pending Verification": "bg-[#EFF6FF] text-[#1D4ED8]",
  "Resubmit Requested": "bg-[#FEF3C7] text-[#B45309]",
  "Verified by GEA-SK": "bg-[#DCFCE7] text-[#15803D]",
  "Approved Offers": "bg-[#DCFCE7] text-[#166534]",
  Rejected: "bg-[#FEE2E2] text-[#B91C1C]",
  Draft: "bg-[#F3F4F6] text-[#1E293B]",
};

export function VendorApplicationsPortal() {
  const { applications } = useVendorPortal();
  const [selectedCard, setSelectedCard] = useState<string>("all");
  const [searchInput, setSearchInput] = useState("");
  const [statusSelect, setStatusSelect] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const statusCards = useMemo(() => {
    const countOf = (st: StudentAppStatus) =>
      applications.filter((a) => a.status === st).length;

    return [
      {
        label: "TOTAL APPLICATIONS",
        value: applications.length,
        filter: "all",
        valueColor: "text-[#0F172A]",
      },
      {
        label: "PENDING VERIFICATION",
        value: countOf("Pending Verification"),
        filter: "Pending Verification",
        valueColor: "text-[#2563EB]",
      },
      {
        label: "RESUBMIT REQUESTED",
        value: countOf("Resubmit Requested"),
        filter: "Resubmit Requested",
        valueColor: "text-[#D97706]",
      },
      {
        label: "VERIFIED BY GEA-SK",
        value: countOf("Verified by GEA-SK"),
        filter: "Verified by GEA-SK",
        valueColor: "text-[#16A34A]",
      },
      {
        label: "APPROVED OFFERS",
        value: countOf("Approved Offers"),
        filter: "Approved Offers",
        valueColor: "text-[#16A34A]",
      },
      {
        label: "REJECTED",
        value: countOf("Rejected"),
        filter: "Rejected",
        valueColor: "text-[#DC2626]",
      },
      {
        label: "DRAFTS",
        value: countOf("Draft"),
        filter: "Draft",
        valueColor: "text-[#475569]",
      },
    ];
  }, [applications]);

  const filteredApps = useMemo(() => {
    const activeStatus =
      selectedCard !== "all" ? selectedCard : appliedStatus;
    const q = appliedSearch.trim().toLowerCase();

    const list = applications.filter((a) => {
      if (activeStatus !== "all" && a.status !== activeStatus) return false;
      if (
        q &&
        !`${a.firstName} ${a.lastName}`.toLowerCase().includes(q) &&
        !a.passportNumber.toLowerCase().includes(q) &&
        !a.appRef.toLowerCase().includes(q) &&
        !a.universityName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "oldest") {
      return [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      );
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [applications, selectedCard, appliedStatus, appliedSearch, sortBy]);

  function handleApplyFilter(e: React.FormEvent) {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setAppliedStatus(statusSelect);
    setSelectedCard(statusSelect);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">My Applications</h1>
          <p className="text-xs text-[#475569]">
            Track, submit, and manage your students&apos; university applications and admission offers.
          </p>
        </div>
        <Link
          href="/vendor/applications/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="size-3.5" />
          New Student Application
        </Link>
      </div>

      {/* 7 Status Cards Row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {statusCards.map((card) => {
          const isSelected = selectedCard === card.filter;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => {
                setSelectedCard(card.filter);
                setStatusSelect(card.filter);
                setAppliedStatus(card.filter);
              }}
              className={cn(
                "rounded-xl bg-white p-4 text-left transition-all cursor-pointer shadow-[0_2px_6px_rgba(15,23,42,0.06)]",
                isSelected
                  ? "border-2 border-[#2563EB] bg-[#EFF6FF]/40"
                  : "border border-[#E2E8F0] hover:border-[#94A3B8]"
              )}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569] leading-tight">
                {card.label}
              </p>
              <p className={cn("mt-2 text-2xl font-bold tabular-nums", card.valueColor)}>
                {card.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Filter Bar */}
      <form
        onSubmit={handleApplyFilter}
        className="rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] grid grid-cols-1 gap-3 md:grid-cols-12 items-end"
      >
        <div className="md:col-span-5 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
            SEARCH
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setAppliedSearch(e.target.value);
              }}
              placeholder="Student name, passport, app #..."
              className="h-9 rounded-lg border-[#E2E8F0] bg-[#F8FAFC] pl-8 text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
            STATUS
          </label>
          <select
            aria-label="Filter status"
            value={statusSelect}
            onChange={(e) => setStatusSelect(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
          >
            <option value="all">All Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Resubmit Requested">Resubmit Requested</option>
            <option value="Verified by GEA-SK">Verified by GEA-SK</option>
            <option value="Approved Offers">Approved Offers</option>
            <option value="Rejected">Rejected</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
            SORT BY
          </label>
          <select
            aria-label="Sort applications"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Student Name A-Z</option>
          </select>
        </div>

        <div className="md:col-span-1">
          <Button
            type="submit"
            className="h-9 w-full rounded-lg bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Filter
          </Button>
        </div>
      </form>

      {/* Applications Table / Empty State */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#E2E8F0] px-5 py-3">
          <p className="text-xs font-semibold text-[#0F172A]">
            {filteredApps.length} Application{filteredApps.length === 1 ? "" : "s"} Found
          </p>
        </div>

        {filteredApps.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 py-14 text-center px-4">
            <FileText className="size-8 text-[#CBD5E1]" strokeWidth={1.5} />
            <p className="text-sm font-semibold text-[#0F172A]">
              No student applications found
            </p>
            <p className="text-xs text-[#475569]">
              Submit a new student dossier or adjust your filter parameters.
            </p>
            <Link
              href="/vendor/applications/new"
              className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Plus className="size-3.5" />
              Submit New Application
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  <th className="px-4 py-3">App Ref</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Passport</th>
                  <th className="px-4 py-3">University &amp; Program</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-[11px] text-[#475569]">{app.studentEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#334155] whitespace-nowrap">
                      {app.passportNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{app.universityName}</p>
                      <p className="text-[11px] text-[#475569]">
                        {app.studyLevel} · {app.programName}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#475569] whitespace-nowrap">
                      {formatDateShort(app.updatedAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          STATUS_BADGE_CLASS[app.status]
                        )}
                      >
                        {app.status}
                      </span>
                      <p className="mt-1 text-[10px] text-[#475569]">
                        Stage: {app.workflowStage}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <StudentDossierSheet application={app} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StudentDossierSheet({
  application,
}: {
  application: CrmStudentApplication;
}) {
  const { mailLogs, sendMailWithCopy } = useVendorPortal();
  const [activeTab, setActiveTab] = useState<
    "overview" | "academics" | "documents" | "mail"
  >("overview");
  const [mailSubject, setMailSubject] = useState(
    `[${application.appRef}] Follow-up — ${application.firstName} ${application.lastName}`
  );
  const [mailMessage, setMailMessage] = useState("");
  const [mailNotice, setMailNotice] = useState<string | null>(null);

  const appMailLogs = useMemo(
    () =>
      mailLogs.filter(
        (m) =>
          m.applicationId === application.id || m.appRef === application.appRef
      ),
    [mailLogs, application.id, application.appRef]
  );

  const activeStageIndex = Math.max(
    0,
    WORKFLOW_STAGES.indexOf(application.workflowStage)
  );

  function handleSendTrackedMail(e: React.FormEvent) {
    e.preventDefault();
    if (!mailMessage.trim()) return;
    sendMailWithCopy({
      applicationId: application.id,
      appRef: application.appRef,
      toEmail: "operations@gea-sk.com",
      subject: mailSubject.trim() || `[${application.appRef}] Vendor Query`,
      bodyPreview: mailMessage.trim(),
    });
    setMailMessage("");
    setMailNotice("Email logged and copied to Central Operations.");
  }

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 rounded-lg border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#1E293B] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        View
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[58vw] lg:w-[54vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#E2E8F0] bg-gradient-to-r from-[#F8FAFC] to-[#EFF6FF]/60 px-6 py-5">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-md bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
              {application.appRef}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                STATUS_BADGE_CLASS[application.status]
              )}
            >
              {application.status}
            </span>
          </div>
          <SheetTitle className="mt-1.5 text-lg font-semibold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-[13px] text-[#475569]">
            {application.universityName} · {application.programName} ({application.targetIntake})
          </SheetDescription>
        </SheetHeader>

        {/* Clean 4-Tab Bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E2E8F0] bg-white px-6 py-2.5">
          {(
            [
              { key: "overview", label: "Overview" },
              { key: "academics", label: "Academics & IELTS" },
              {
                key: "documents",
                label: `Documents (${application.documents.length})`,
              },
              { key: "mail", label: `Mail Track (${appMailLogs.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                activeTab === tab.key
                  ? "bg-[#2563EB] text-white shadow-2xs"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-[13px]">
          {activeTab === "overview" && (
            <>
              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#475569]">
                  Application Progress
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {WORKFLOW_STAGES.map((stage, idx) => {
                    const done = idx < activeStageIndex;
                    const current = idx === activeStageIndex;
                    return (
                      <div
                        key={stage}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-xs",
                          current
                            ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                            : done
                              ? "border-[#BBF7D0] bg-[#ECFDF5] font-medium text-[#15803D]"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                        )}
                      >
                        <span className="mr-1 font-semibold">{idx + 1}.</span>
                        {stage}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#475569]">
                  Student &amp; Passport Information
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div>
                    <p className="text-xs text-[#475569]">Full Name</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A]">
                      {application.firstName} {application.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Passport Number</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#0F172A]">
                      {application.passportNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Date of Birth &amp; Gender</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {application.dateOfBirth || "—"} · {application.gender}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Nationality</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {application.nationality}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Email Address</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {application.studentEmail}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#475569]">Contact Number</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {application.primaryContactNo}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#475569]">Permanent Address</p>
                    <p className="mt-0.5 font-medium text-[#0F172A]">
                      {application.permanentAddress || "—"}
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === "academics" && (
            <section className="space-y-3">
              <h3 className="text-xs font-semibold text-[#475569]">
                Academic Background &amp; English Proficiency
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-xs text-[#475569]">Qualification</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {application.highestQualification}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Institution</p>
                  <p className="mt-0.5 font-medium text-[#0F172A]">
                    {application.institutionName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Major &amp; Passing Year</p>
                  <p className="mt-0.5 font-medium text-[#0F172A]">
                    {application.fieldMajor} ({application.yearOfPassing})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Score / Marks</p>
                  <p className="mt-0.5 font-medium text-[#0F172A]">
                    {application.marksScore}
                    {application.englishTestScore
                      ? ` · ${application.englishTestScore}`
                      : ""}
                  </p>
                </div>
                {application.ieltsDetails && (
                  <div className="sm:col-span-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#1E3A8A]">
                        IELTS ({application.ieltsDetails.testVariant}) — Overall Band{" "}
                        {application.ieltsDetails.overallBand}
                      </span>
                      {application.ieltsDetails.trfNumber && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-medium text-[#1D4ED8]">
                          TRF: {application.ieltsDetails.trfNumber}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div className="rounded-lg bg-white px-3 py-1.5">
                        <span className="text-[#475569]">Listening: </span>
                        <strong className="text-[#0F172A]">
                          {application.ieltsDetails.listening || "—"}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-white px-3 py-1.5">
                        <span className="text-[#475569]">Reading: </span>
                        <strong className="text-[#0F172A]">
                          {application.ieltsDetails.reading || "—"}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-white px-3 py-1.5">
                        <span className="text-[#475569]">Writing: </span>
                        <strong className="text-[#0F172A]">
                          {application.ieltsDetails.writing || "—"}
                        </strong>
                      </div>
                      <div className="rounded-lg bg-white px-3 py-1.5">
                        <span className="text-[#475569]">Speaking: </span>
                        <strong className="text-[#0F172A]">
                          {application.ieltsDetails.speaking || "—"}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === "documents" && (
            <section className="space-y-4">
              {/* Clean Google Drive Banner */}
              <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4C1D95]">
                    <FolderOpen className="size-4 text-[#6D28D9]" />
                    Student Google Drive Folder
                  </p>
                  <p className="text-xs text-[#5B21B6]">
                    Documents uploaded once are viewable inside the CRM and directly in Google Drive.
                  </p>
                </div>
                <a
                  href={application.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3.5 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                >
                  Open Google Drive
                  <ExternalLink className="size-3.5" />
                </a>
              </div>

              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#CBD5E1] bg-white">
                {application.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                      <p className="text-xs text-[#475569]">
                        {doc.fileName} · {doc.sizeLabel}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <CrmDocumentPreviewButton
                        doc={doc}
                        studentName={`${application.firstName} ${application.lastName}`}
                        appRef={application.appRef}
                        driveFolderUrl={application.referenceLink}
                      />
                      <a
                        href={application.referenceLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                      >
                        Drive
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "mail" && (
            <section className="space-y-4">
              <div className="space-y-2.5">
                {appMailLogs.map((mail) => (
                  <div
                    key={mail.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                        <Mail className="size-4 text-[#2563EB]" />
                        {mail.subject}
                      </span>
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
                        {mail.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {mail.bodyPreview}
                    </p>
                    <p className="text-xs text-[#475569]">
                      To: {mail.toEmail}
                      {mail.ccCentral && mail.ccEmail
                        ? ` · Copy sent to: ${mail.ccEmail}`
                        : ""}
                      {" · "}
                      {mail.sentAt}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendTrackedMail}
                className="rounded-xl border border-[#CBD5E1] bg-white p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-[#0F172A]">
                  Send Email Update to Central (Copy Sent Automatically)
                </p>
                <Input
                  value={mailSubject}
                  onChange={(e) => setMailSubject(e.target.value)}
                  placeholder="Email subject"
                  className="h-9 rounded-lg border-[#CBD5E1] text-xs"
                />
                <div className="flex gap-2">
                  <Input
                    value={mailMessage}
                    onChange={(e) => setMailMessage(e.target.value)}
                    placeholder="Write message to Super Admin & Operations..."
                    className="h-9 rounded-lg border-[#CBD5E1] text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    <Send className="mr-1.5 size-3.5" />
                    Send
                  </Button>
                </div>
                {mailNotice && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
                    <CheckCircle2 className="size-4" />
                    {mailNotice}
                  </p>
                )}
              </form>
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
