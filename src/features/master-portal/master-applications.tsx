"use client";

import React, { useMemo, useState } from "react";
import {
  BellRing,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  GraduationCap,
  Mail,
  Phone,
  Search,
  Send,
  UserCheck,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type {
  CrmStudentApplication,
  StudentAppStatus,
  WorkflowStage,
} from "@/features/crm-store/crm-types";
import { CrmDocumentPreviewButton } from "@/components/common/crm-document-preview";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STATUS_BADGE: Record<StudentAppStatus, string> = {
  "Pending Verification": "bg-[#EDE9FE] text-[#4C1D95]",
  "Resubmit Requested": "bg-[#FEF3C7] text-[#92400E]",
  "Verified by GEA-SK": "bg-[#DCFCE7] text-[#166534]",
  "Approved Offers": "bg-[#DCFCE7] text-[#14532D]",
  Rejected: "bg-[#FEE2E2] text-[#991B1B]",
  Draft: "bg-[#E2E8F0] text-[#334155]",
};

const WORKFLOW_STAGES: WorkflowStage[] = [
  "Vendor",
  "Super Admin & Operation",
  "University",
  "Offer Received",
  "Commission Statement",
  "Review & Settlement",
];

export function MasterApplicationsPortal() {
  const { activeUser } = useRoleContext();
  const {
    applications,
    partners,
    mailLogs,
    updateApplicationStage,
    sendMailWithCopy,
  } = useCrmStore();

  const [partnerFilter, setPartnerFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reminderApp, setReminderApp] =
    useState<CrmStudentApplication | null>(null);
  const [reminderTarget, setReminderTarget] = useState<
    "Operation & University" | "Vendor"
  >("Operation & University");
  const [reminderNote, setReminderNote] = useState(
    "Please review and take action on this pending student application."
  );
  const [notice, setNotice] = useState<string | null>(null);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((a) => {
      if (a.status === "Draft") {
        return false;
      }
      if (partnerFilter !== "ALL" && a.partnerId !== partnerFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.appRef.toLowerCase().includes(q) ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.passportNumber.toLowerCase().includes(q) ||
        a.vendorName.toLowerCase().includes(q) ||
        a.partnerCode.toLowerCase().includes(q) ||
        a.universityName.toLowerCase().includes(q) ||
        a.programName.toLowerCase().includes(q)
      );
    });
  }, [applications, partnerFilter, searchQuery]);

  const { slice: pagedApps, safePage } = paginateItems(
    filteredApps,
    page,
    pageSize
  );

  function openReminderModal(app: CrmStudentApplication) {
    setReminderApp(app);
    setReminderTarget("Operation & University");
    setReminderNote(
      `Reminder: Please review application ${app.appRef} (${app.firstName} ${app.lastName}) for ${app.universityName}.`
    );
  }

  function handleSendReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!reminderApp) return;
    const isVendor = reminderTarget === "Vendor";
    const partnerEmail =
      partners.find((p) => p.id === reminderApp.partnerId)?.email ?? "";
    sendMailWithCopy({
      applicationId: reminderApp.id,
      appRef: reminderApp.appRef,
      fromRole: "Super Admin",
      fromEmail: activeUser.email || "admin@gea-sk.com",
      toRole: isVendor ? "Vendor" : "Central (Super Admin & Operation)",
      toEmail: isVendor ? partnerEmail : "",
      subject: `[Reminder] Action Needed: ${reminderApp.appRef} — ${reminderApp.firstName} ${reminderApp.lastName}`,
      bodyPreview: reminderNote.trim(),
      ccCentral: true,
    });
    setNotice(
      `Reminder email sent for ${reminderApp.appRef} to ${reminderTarget} and logged in Mail Track.`
    );
    setReminderApp(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Applications &amp; Students
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Submitted student files organized by partner with documents, email tracking, and reminders.
          </p>
        </div>
        <span className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#374151] self-start sm:self-center tabular-nums">
          {filteredApps.length} Application
          {filteredApps.length === 1 ? "" : "s"}
        </span>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Partner Filter & Search */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center flex-1">
          <div className="w-full sm:w-64">
            <select
              aria-label="Filter by Partner"
              value={partnerFilter}
              onChange={(e) => setPartnerFilter(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm font-medium text-[#0F172A]"
            >
              <option value="ALL">All Partners ({partners.length})</option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.partnerCode})
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name, passport, App ID, or university..."
              className="h-10 pl-10 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">App ID</th>
                <th className="px-4 py-3.5">Partner</th>
                <th className="px-4 py-3.5">Student &amp; Passport</th>
                <th className="px-4 py-3.5">University &amp; Program</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Mail Track &amp; Reminder</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No applications match the selected partner or search filter.
                  </td>
                </tr>
              ) : (
                pagedApps.map((app) => {
                  const appMails = mailLogs.filter(
                    (m) => m.applicationId === app.id || m.appRef === app.appRef
                  );
                  const latestMail = appMails[0];

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-4 py-4 align-top font-mono text-xs font-bold text-[#5B21B6] whitespace-nowrap">
                        <div>{app.appRef}</div>
                        <div className="mt-0.5 font-sans text-[11px] font-normal text-[#64748B]">
                          {formatDateShort(app.updatedAt)}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold text-[#0F172A]">
                          {app.vendorName}
                        </p>
                        <p className="font-mono text-xs text-[#5B21B6]">
                          {app.partnerCode}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold text-[#0F172A]">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          Passport: {app.passportNumber} · {app.nationality}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-medium text-[#0F172A]">
                          {app.universityName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {app.programName} · {app.targetIntake}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                            STATUS_BADGE[app.status]
                          )}
                        >
                          {app.status}
                        </span>
                        <p className="mt-1 text-xs text-[#64748B]">
                          Stage: {app.workflowStage}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="space-y-1.5">
                          <div className="text-xs text-[#475569]">
                            {latestMail ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 font-medium text-[#166534]">
                                <Mail className="size-3" />
                                {latestMail.status} ({appMails.length})
                              </span>
                            ) : (
                              <span className="text-[#64748B]">
                                No emails sent yet
                              </span>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openReminderModal(app)}
                            className="h-7 rounded-lg border-[#FCD34D] bg-[#FFFBEB] px-2.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                          >
                            <BellRing className="mr-1 size-3" />
                            Send Reminder
                          </Button>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top text-right whitespace-nowrap">
                        <FullApplicationSheet
                          application={app}
                          appMails={appMails}
                          onStageUpdate={(patch) => {
                            updateApplicationStage(app.id, patch);
                            setNotice(
                              `Updated ${app.appRef} (${app.firstName} ${app.lastName}).`
                            );
                          }}
                          onSendReminder={() => openReminderModal(app)}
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
          totalItems={filteredApps.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Reminder Dialog */}
      <Dialog
        open={Boolean(reminderApp)}
        onOpenChange={(open) => {
          if (!open) setReminderApp(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Send Application Reminder
            </DialogTitle>
            {reminderApp && (
              <p className="mt-0.5 text-xs text-[#475569]">
                {reminderApp.appRef} · {reminderApp.firstName}{" "}
                {reminderApp.lastName}
              </p>
            )}
          </div>

          <form onSubmit={handleSendReminder} className="p-6 space-y-4 text-sm">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Send Reminder To
              </label>
              <select
                value={reminderTarget}
                onChange={(e) =>
                  setReminderTarget(
                    e.target.value as "Operation & University" | "Vendor"
                  )
                }
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="Operation & University">
                  Operations &amp; University Desk
                </option>
                <option value="Vendor">
                  Partner ({reminderApp?.vendorName})
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Reminder Message
              </label>
              <Textarea
                value={reminderNote}
                onChange={(e) => setReminderNote(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReminderApp(null)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
                Send Reminder
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FullApplicationSheet({
  application,
  appMails,
  onStageUpdate,
  onSendReminder,
}: {
  application: CrmStudentApplication;
  appMails: ReturnType<typeof useCrmStore>["mailLogs"];
  onStageUpdate: (patch: {
    status: StudentAppStatus;
    workflowStage: WorkflowStage;
  }) => void;
  onSendReminder: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<WorkflowStage>(application.workflowStage);
  const [status, setStatus] = useState<StudentAppStatus>(application.status);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 rounded-lg border-[#C4B5FD] bg-[#F5F3FF] px-3 text-xs font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        Open Application
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:max-w-3xl bg-white border-l border-[#E5E7EB] p-0 flex flex-col"
      >
        <SheetHeader className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-5 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6]">
              {application.appRef}
            </span>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#334155]">
              Partner: {application.vendorName} ({application.partnerCode})
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-sm text-[#475569]">
            {application.universityName} · {application.programName} (
            {application.targetIntake})
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
          {/* 1. Personal Details */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#5B21B6]">
              <UserCheck className="size-4" />
              1. Personal Details
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div>
                <p className="text-[#64748B]">Full Name</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.firstName} {application.lastName}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Passport Number</p>
                <p className="font-mono font-semibold text-[#0F172A]">
                  {application.passportNumber}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Date of Birth / Gender</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.dateOfBirth} · {application.gender}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Nationality</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.nationality}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Email</p>
                <p className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                  <Mail className="size-3 text-[#64748B]" />
                  {application.studentEmail}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Contact Number</p>
                <p className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                  <Phone className="size-3 text-[#64748B]" />
                  {application.primaryContactNo}
                  {application.secondaryContactNo
                    ? ` / ${application.secondaryContactNo}`
                    : ""}
                </p>
              </div>
              {application.applyingAgentName && (
                <div>
                  <p className="text-[#64748B]">Applying Agent / Counselor</p>
                  <p className="font-semibold text-[#0F172A]">
                    {application.applyingAgentName}
                  </p>
                </div>
              )}
              <div className="sm:col-span-3">
                <p className="text-[#64748B]">Permanent Address</p>
                <p className="font-medium text-[#0F172A]">
                  {application.permanentAddress}
                </p>
              </div>
            </div>
          </section>

          {/* 2. Academic & English Proficiency */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#5B21B6]">
              <GraduationCap className="size-4" />
              2. Academic &amp; English Proficiency
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div>
                <p className="text-[#64748B]">Highest Qualification</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.highestQualification}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Institution</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.institutionName}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Major / Year / Score</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.fieldMajor} ({application.yearOfPassing}) ·{" "}
                  {application.marksScore}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">English Test</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.englishTestType || "Not Specified"}{" "}
                  {application.englishTestScore
                    ? `· ${application.englishTestScore}`
                    : ""}
                </p>
              </div>
              {application.ieltsDetails && (
                <div className="sm:col-span-2">
                  <p className="text-[#64748B]">IELTS Breakdown</p>
                  <p className="font-semibold text-[#0F172A]">
                    Overall {application.ieltsDetails.overallBand} (L:{" "}
                    {application.ieltsDetails.listening}, R:{" "}
                    {application.ieltsDetails.reading}, W:{" "}
                    {application.ieltsDetails.writing}, S:{" "}
                    {application.ieltsDetails.speaking})
                    {application.ieltsDetails.trfNumber
                      ? ` · TRF: ${application.ieltsDetails.trfNumber}`
                      : ""}
                  </p>
                </div>
              )}
              {application.academicNotes && (
                <div className="sm:col-span-3">
                  <p className="text-[#64748B]">Academic Notes</p>
                  <p className="text-[#0F172A]">{application.academicNotes}</p>
                </div>
              )}
            </div>
          </section>

          {/* 3. University & Course Selection */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#5B21B6]">
              <Building2 className="size-4" />
              3. University &amp; Course Preferences
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div>
                <p className="text-[#64748B]">Destination Country</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.destinationCountry}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">University</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.universityName}
                </p>
              </div>
              <div>
                <p className="text-[#64748B]">Study Level &amp; Intake</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.studyLevel} · {application.targetIntake}
                </p>
              </div>
              <div className="sm:col-span-3">
                <p className="text-[#64748B]">Program Name</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.programName}
                </p>
              </div>
              {application.specialRequests && (
                <div className="sm:col-span-3">
                  <p className="text-[#64748B]">Special Requests</p>
                  <p className="text-[#0F172A]">{application.specialRequests}</p>
                </div>
              )}
            </div>
          </section>

          {/* 4. Documents (CRM View + Drive Link) */}
          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#5B21B6]">
                <FileText className="size-4" />
                4. Uploaded Documents ({application.documents.length})
              </h3>
              <a
                href={application.referenceLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6]"
              >
                <FolderOpen className="size-3.5" />
                Open Drive Folder
                <ExternalLink className="size-3" />
              </a>
            </div>

            <div className="space-y-2">
              {application.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                    <p className="font-mono text-[#475569]">
                      {doc.fileName} · {doc.sizeLabel} ·{" "}
                      {doc.verifiedByOps ? "Verified" : "Pending check"}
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
          </section>

          {/* 5. Stage Control & Mail History */}
          <section className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#0F172A]">
                5. Workflow Stage &amp; Mail History
              </h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onSendReminder}
                className="h-8 rounded-lg border-[#FCD34D] bg-[#FFFBEB] px-3 text-xs font-semibold text-[#92400E] cursor-pointer"
              >
                <BellRing className="mr-1.5 size-3.5" />
                Send Reminder
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                aria-label="Workflow stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as WorkflowStage)}
                className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#0F172A]"
              >
                {WORKFLOW_STAGES.map((st) => (
                  <option key={st} value={st}>
                    Stage: {st}
                  </option>
                ))}
              </select>
              <select
                aria-label="Application status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StudentAppStatus)}
                className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#0F172A]"
              >
                {(
                  [
                    "Draft",
                    "Pending Verification",
                    "Resubmit Requested",
                    "Verified by GEA-SK",
                    "Approved Offers",
                    "Rejected",
                  ] as const
                ).map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={() => {
                  onStageUpdate({ status, workflowStage: stage });
                  setOpen(false);
                }}
                className="h-8 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Status Change
              </Button>
            </div>

            {appMails.length > 0 && (
              <div className="space-y-2 border-t border-[#E5E7EB] pt-3">
                <p className="text-xs font-semibold text-[#475569]">
                  Emails Sent ({appMails.length})
                </p>
                {appMails.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        {m.subject}
                      </span>
                      <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-medium text-[#166534]">
                        {m.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#475569]">
                      {m.fromRole} → {m.toRole} · {m.sentAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
