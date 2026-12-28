"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BellRing,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  GraduationCap,
  Mail,
  Phone,
  RotateCcw,
  Search,
  Send,
  UserCheck,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type {
  CrmStudentApplication,
  StudentAppStatus,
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

function getPlainStatusBadge(status: StudentAppStatus) {
  switch (status) {
    case "Pending Verification":
      return { label: "Needs Check", cls: "bg-[#CCFBF1] text-[#0F766E]" };
    case "Resubmit Requested":
      return { label: "Waiting for Partner", cls: "bg-[#FEF3C7] text-[#92400E]" };
    case "Verified by GEA-SK":
      return { label: "Sent to University", cls: "bg-[#DCFCE7] text-[#166534]" };
    case "Approved Offers":
      return { label: "Offer Issued", cls: "bg-[#DCFCE7] text-[#14532D]" };
    case "Rejected":
      return { label: "Rejected", cls: "bg-[#FEE2E2] text-[#991B1B]" };
    default:
      return { label: status, cls: "bg-[#E2E8F0] text-[#334155]" };
  }
}

export function OperationApplicationsPortal() {
  const { activeUser } = useRoleContext();
  const {
    applications,
    partners,
    mailLogs,
    updateApplicationStage,
    updateDocumentVerification,
    addOperationNote,
    sendMailWithCopy,
  } = useCrmStore();

  const [partnerFilter, setPartnerFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reminderApp, setReminderApp] =
    useState<CrmStudentApplication | null>(null);
  const [reminderTarget, setReminderTarget] = useState<
    "Vendor" | "University"
  >("Vendor");
  const [reminderNote, setReminderNote] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const submittedApps = useMemo(
    () => applications.filter((a) => a.status !== "Draft"),
    [applications]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submittedApps.filter((a) => {
      if (partnerFilter !== "ALL" && a.partnerId !== partnerFilter) {
        return false;
      }
      if (statusFilter !== "all" && a.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.appRef.toLowerCase().includes(q) ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.passportNumber.toLowerCase().includes(q) ||
        a.universityName.toLowerCase().includes(q) ||
        a.vendorName.toLowerCase().includes(q) ||
        a.partnerCode.toLowerCase().includes(q)
      );
    });
  }, [submittedApps, partnerFilter, statusFilter, searchQuery]);

  const { slice: pagedApps, safePage } = paginateItems(filtered, page, pageSize);

  function getPartnerEmail(app: CrmStudentApplication) {
    return (
      partners.find((p) => p.id === app.partnerId)?.email ??
      partners[0]?.email ??
      "partner@gea-sk.com"
    );
  }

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
    if (!isSupabaseConfigured()) {
      sendMailWithCopy({
        applicationId: app.id,
        appRef: app.appRef,
        fromRole: "Operation",
        fromEmail: activeUser.email || "operations@gea-sk.com",
        toRole: "University",
        toEmail: "",
        subject: `[${app.appRef}] Verified Application — ${app.firstName} ${app.lastName}`,
        bodyPreview: `All student details and documents checked and forwarded to ${app.universityName}.`,
        ccCentral: true,
      });
    }
    setNotice(
      `${app.appRef} (${app.firstName} ${app.lastName}) approved and sent to ${app.universityName}.`
    );
  }

  function handleAskPartnerToFix(
    app: CrmStudentApplication,
    reason: string,
    docLabel?: string
  ) {
    const cleanReason =
      reason.trim() ||
      (docLabel
        ? `Please upload a clear updated copy of ${docLabel}.`
        : "Please check and update the missing student details or documents.");

    updateApplicationStage(app.id, {
      status: "Resubmit Requested",
      workflowStage: "Vendor",
    });
    addOperationNote({
      applicationId: app.id,
      targetRole: "Vendor",
      note: docLabel ? `${docLabel}: ${cleanReason}` : cleanReason,
      followUpDate: new Date().toISOString().slice(0, 10),
    });
    if (!isSupabaseConfigured()) {
      sendMailWithCopy({
        applicationId: app.id,
        appRef: app.appRef,
        fromRole: "Operation",
        fromEmail: activeUser.email || "operations@gea-sk.com",
        toRole: "Vendor",
        toEmail: getPartnerEmail(app),
        subject: `[${app.appRef}] Action Needed — ${app.firstName} ${app.lastName}`,
        bodyPreview: docLabel ? `${docLabel}: ${cleanReason}` : cleanReason,
        ccCentral: true,
      });
    }
    setNotice(
      `Sent fix request for ${app.appRef} to ${app.vendorName} and logged in Follow-ups.`
    );
  }

  function openReminderModal(app: CrmStudentApplication) {
    setReminderApp(app);
    setReminderTarget(
      app.workflowStage === "University" ? "University" : "Vendor"
    );
    setReminderNote(
      `Reminder: Please check application ${app.appRef} (${app.firstName} ${app.lastName}).`
    );
  }

  function handleSendReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!reminderApp) return;
    const isVendor = reminderTarget === "Vendor";
    sendMailWithCopy({
      applicationId: reminderApp.id,
      appRef: reminderApp.appRef,
      fromRole: "Operation",
      fromEmail: activeUser.email || "operations@gea-sk.com",
      toRole: isVendor ? "Vendor" : "University",
      toEmail: isVendor ? getPartnerEmail(reminderApp) : "",
      subject: `[Reminder] ${reminderApp.appRef} — ${reminderApp.firstName} ${reminderApp.lastName}`,
      bodyPreview: reminderNote.trim(),
      ccCentral: true,
    });
    setNotice(
      `Reminder sent for ${reminderApp.appRef} to ${
        isVendor ? reminderApp.vendorName : reminderApp.universityName
      }.`
    );
    setReminderApp(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Application Management
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Review student details, verify documents, request corrections, or forward to universities.
          </p>
        </div>
        <span className="inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-[#374151] self-start sm:self-center tabular-nums">
          {filtered.length} Application{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Simple Filter Bar */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <select
            aria-label="Filter by partner"
            value={partnerFilter}
            onChange={(e) => setPartnerFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
          >
            <option value="ALL">All Partners ({partners.length})</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.partnerCode})
              </option>
            ))}
          </select>
        </div>

        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student name, passport, App ID, or university..."
            className="h-10 pl-10 text-sm"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
          >
            <option value="all">All Statuses</option>
            <option value="Pending Verification">Needs Check</option>
            <option value="Resubmit Requested">Waiting for Partner</option>
            <option value="Verified by GEA-SK">Sent to University</option>
            <option value="Approved Offers">Offer Issued</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Clean Applications Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">App ID</th>
                <th className="px-4 py-3.5">Student &amp; Docs</th>
                <th className="px-4 py-3.5">Partner</th>
                <th className="px-4 py-3.5">University &amp; Program</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Mail Track &amp; Reminder</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No submitted applications match this filter.
                  </td>
                </tr>
              ) : (
                pagedApps.map((app) => {
                  const appMails = mailLogs.filter(
                    (m) => m.applicationId === app.id || m.appRef === app.appRef
                  );
                  const approvedDocs = app.documents.filter(
                    (d) => d.verifiedByOps
                  ).length;
                  const badge = getPlainStatusBadge(app.status);

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-4 py-4 align-top font-mono text-xs font-bold text-[#0F766E] whitespace-nowrap">
                        <div>{app.appRef}</div>
                        <div className="mt-0.5 font-sans text-[11px] font-normal text-[#64748B]">
                          {formatDateShort(app.updatedAt)}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold text-[#0F172A]">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          Passport: {app.passportNumber} · {approvedDocs}/
                          {app.documents.length} files checked
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold text-[#0F172A]">
                          {app.vendorName}
                        </p>
                        <p className="font-mono text-xs text-[#0F766E]">
                          {app.partnerCode}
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
                            badge.cls
                          )}
                        >
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="space-y-1.5">
                          <div className="text-xs text-[#475569]">
                            {appMails.length > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 font-medium text-[#166534]">
                                <Mail className="size-3" />
                                {appMails.length} email
                                {appMails.length === 1 ? "" : "s"} sent
                              </span>
                            ) : (
                              <span className="text-[#64748B]">
                                No emails yet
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
                        <OperationApplicationSheet
                          application={app}
                          appMails={appMails}
                          onApproveDoc={(docId, nextVal) => {
                            updateDocumentVerification(app.id, docId, {
                              verifiedByOps: nextVal,
                              sharedWithUniversity: nextVal,
                            });
                            setNotice(
                              nextVal
                                ? "Document approved for University review."
                                : "Document unmarked."
                            );
                          }}
                          onForward={() => handleForwardToUniversity(app)}
                          onClarification={(reason, docLabel) =>
                            handleAskPartnerToFix(app, reason, docLabel)
                          }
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
          totalItems={filtered.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Send Reminder Modal */}
      <Dialog
        open={Boolean(reminderApp)}
        onOpenChange={(open) => {
          if (!open) setReminderApp(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Send Reminder Email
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
                Who should receive this reminder?
              </label>
              <select
                value={reminderTarget}
                onChange={(e) =>
                  setReminderTarget(e.target.value as "Vendor" | "University")
                }
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                <option value="Vendor">
                  Partner ({reminderApp?.vendorName})
                </option>
                <option value="University">
                  University ({reminderApp?.universityName})
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Message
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
                className="h-9 rounded-lg bg-[#0F766E] px-4 font-semibold text-white hover:bg-[#115E59] cursor-pointer"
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

function OperationApplicationSheet({
  application,
  appMails,
  onApproveDoc,
  onForward,
  onClarification,
  onSendReminder,
}: {
  application: CrmStudentApplication;
  appMails: ReturnType<typeof useCrmStore>["mailLogs"];
  onApproveDoc: (docId: string, nextVal: boolean) => void;
  onForward: () => void;
  onClarification: (reason: string, docLabel?: string) => void;
  onSendReminder: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"details" | "documents" | "emails">(
    "details"
  );
  const [showFixForm, setShowFixForm] = useState(false);
  const [fixDoc, setFixDoc] = useState("");
  const [fixReason, setFixReason] = useState("");

  const badge = getPlainStatusBadge(application.status);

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
        Open Application
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:max-w-3xl bg-white border-l border-[#E5E7EB] p-0 flex flex-col"
      >
        {/* Clean Header + 3 Easy Tabs */}
        <SheetHeader className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-5 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 font-mono text-xs font-bold text-[#134E4A]">
              {application.appRef}
            </span>
            <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#334155]">
              Partner: {application.vendorName}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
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
            {application.universityName} · {application.programName} (
            {application.targetIntake})
          </SheetDescription>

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
                  label: `Documents (${application.documents.length})`,
                  icon: FileText,
                },
                {
                  key: "emails",
                  label: `Emails & Reminders (${appMails.length})`,
                  icon: Mail,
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
                      ? "bg-[#0F766E] text-white"
                      : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F1F5F9]"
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
          {/* Tab 1: Full Student & Course Details */}
          {tab === "details" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0F766E]">
                  <UserCheck className="size-4" />
                  Personal Details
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
                  <div>
                    <p className="text-xs text-[#64748B]">Email</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.studentEmail}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Phone</p>
                    <p className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                      <Phone className="size-3.5 text-[#64748B]" />
                      {application.primaryContactNo}
                    </p>
                  </div>
                  {application.applyingAgentName && (
                    <div>
                      <p className="text-xs text-[#64748B]">
                        Applying Agent / Counselor
                      </p>
                      <p className="font-medium text-[#0F172A]">
                        {application.applyingAgentName}
                      </p>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <p className="text-xs text-[#64748B]">Permanent Address</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.permanentAddress}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0F766E]">
                  <GraduationCap className="size-4" />
                  Academic &amp; English Proficiency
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
                      School / University &amp; Marks
                    </p>
                    <p className="font-medium text-[#0F172A]">
                      {application.institutionName} · {application.yearOfPassing}{" "}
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
                      <p className="mt-1 text-xs text-[#475569]">
                        IELTS Overall {application.ieltsDetails.overallBand}{" "}
                        (L: {application.ieltsDetails.listening}, R:{" "}
                        {application.ieltsDetails.reading}, W:{" "}
                        {application.ieltsDetails.writing}, S:{" "}
                        {application.ieltsDetails.speaking})
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0F766E]">
                  <Building2 className="size-4" />
                  Applied Course &amp; University
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">University</p>
                    <p className="font-semibold text-[#0F172A]">
                      {application.universityName} (
                      {application.destinationCountry})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Program &amp; Intake</p>
                    <p className="font-medium text-[#0F172A]">
                      {application.programName} · {application.targetIntake}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Simple Document Check List */}
          {tab === "documents" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#475569]">
                  Check each document below and mark it Approved.
                </p>
                <a
                  href={application.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
                >
                  <FolderOpen className="size-3.5" />
                  Open Google Drive
                  <ExternalLink className="size-3" />
                </a>
              </div>

              <div className="space-y-3">
                {application.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-[#0F172A]">
                          {doc.label}
                        </p>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-medium",
                            doc.verifiedByOps
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                          )}
                        >
                          {doc.verifiedByOps ? "Approved" : "Not Checked"}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                        {doc.fileName} · {doc.sizeLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <CrmDocumentPreviewButton
                        doc={doc}
                        studentName={`${application.firstName} ${application.lastName}`}
                        appRef={application.appRef}
                        driveFolderUrl={application.referenceLink}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onApproveDoc(doc.id, !doc.verifiedByOps)}
                        className={cn(
                          "h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer",
                          doc.verifiedByOps
                            ? "border-[#86EFAC] bg-[#DCFCE7] text-[#166534]"
                            : "border-[#0F766E] bg-white text-[#0F766E] hover:bg-[#F0FDFA]"
                        )}
                      >
                        <Check className="mr-1 size-3.5" />
                        {doc.verifiedByOps ? "Approved" : "Approve File"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Emails & Reminders */}
          {tab === "emails" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#475569]">
                  Emails sent for this student application.
                </p>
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

              {appMails.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E5E7EB] p-8 text-center text-sm text-[#475569]">
                  No emails sent for this application yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {appMails.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {m.subject}
                        </span>
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-medium text-[#166534]">
                          {m.status}
                        </span>
                      </div>
                      <p className="text-sm text-[#334155]">{m.bodyPreview}</p>
                      <p className="text-[#64748B]">
                        {m.fromRole} → {m.toRole} · {m.sentAt}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Simple Sticky Footer Actions */}
        <div className="border-t border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4 space-y-3">
          {showFixForm && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                <AlertCircle className="size-4" />
                Tell {application.vendorName} what needs to be fixed:
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  aria-label="Which document needs fixing"
                  value={fixDoc}
                  onChange={(e) => setFixDoc(e.target.value)}
                  className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#0F172A]"
                >
                  <option value="">General Application Details</option>
                  {application.documents.map((d) => (
                    <option key={d.id} value={d.label}>
                      Document: {d.label}
                    </option>
                  ))}
                </select>
                <Input
                  value={fixReason}
                  onChange={(e) => setFixReason(e.target.value)}
                  placeholder="Write reason (e.g. unclear passport scan)..."
                  className="h-9 bg-white text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setShowFixForm(false)}
                  className="h-8 rounded-lg text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    onClarification(fixReason, fixDoc);
                    setShowFixForm(false);
                    setOpen(false);
                  }}
                  className="h-8 rounded-lg bg-[#D97706] px-3.5 text-xs font-semibold text-white hover:bg-[#B45309] cursor-pointer"
                >
                  Send Back to Partner
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFixForm((prev) => !prev)}
              className="h-10 rounded-xl border-[#FCD34D] bg-[#FFFBEB] px-4 text-xs sm:text-sm font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
            >
              <RotateCcw className="mr-1.5 size-4" />
              Ask Partner to Fix
            </Button>

            <Button
              type="button"
              onClick={() => {
                onForward();
                setOpen(false);
              }}
              className="h-10 rounded-xl bg-[#0F766E] px-5 text-xs sm:text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
            >
              <Send className="mr-1.5 size-4" />
              Approve &amp; Send to University
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
