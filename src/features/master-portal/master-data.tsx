"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  FolderOpen,
  Globe2,
  Mail,
  Plus,
  Search,
  Send,
} from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/crm-store/crm-seed";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type {
  CrmStudentApplication,
  StudentAppStatus,
  WorkflowStage,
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

const WORKFLOW_STAGES: WorkflowStage[] = [
  "Vendor",
  "Super Admin & Operation",
  "University",
  "Offer Received",
  "Commission Statement",
  "Review & Settlement",
];

const STATUS_BADGE: Record<StudentAppStatus, string> = {
  "Pending Verification": "bg-[#EDE9FE] text-[#4C1D95]",
  "Resubmit Requested": "bg-[#FEF3C7] text-[#92400E]",
  "Verified by GEA-SK": "bg-[#DCFCE7] text-[#166534]",
  "Approved Offers": "bg-[#DCFCE7] text-[#14532D]",
  Rejected: "bg-[#FEE2E2] text-[#991B1B]",
  Draft: "bg-[#E2E8F0] text-[#334155]",
};

type MasterDataTab =
  | "applications"
  | "rules"
  | "mail"
  | "drive"
  | "universities";

export function MasterDataPortal({
  defaultTab = "applications",
}: {
  defaultTab?: MasterDataTab;
}) {
  const {
    applications,
    partners,
    mailLogs,
    countries,
    addCountry,
    masterCourses,
    addMasterCourse,
    updateApplicationStage,
    sendMailWithCopy,
  } = useCrmStore();

  const [activeTab, setActiveTab] = useState<MasterDataTab>(defaultTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  // Add Country quick form
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryIso, setNewCountryIso] = useState("");
  const [newCountryCurrency, setNewCountryCurrency] = useState("EUR");

  // Add Course Commission Rule quick form
  const [ruleUniId, setRuleUniId] = useState(
    PARTNER_UNIVERSITIES[0]?.id ?? "uni-kth"
  );
  const [ruleCourseName, setRuleCourseName] = useState("");
  const [ruleLevel, setRuleLevel] = useState("Master's Degree");
  const [ruleTuition, setRuleTuition] = useState("1450000");
  const [ruleGrossPct, setRuleGrossPct] = useState("20");
  const [rulePartnerPct, setRulePartnerPct] = useState("75");

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter(
      (a) =>
        !q ||
        a.appRef.toLowerCase().includes(q) ||
        a.partnerCode.toLowerCase().includes(q) ||
        a.vendorName.toLowerCase().includes(q) ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.universityName.toLowerCase().includes(q)
    );
  }, [applications, searchQuery]);

  function handleAddCountry(e: React.FormEvent) {
    e.preventDefault();
    if (!newCountryName.trim() || !newCountryIso.trim()) return;
    const created = addCountry({
      name: newCountryName.trim(),
      isoCode: newCountryIso.trim().toUpperCase(),
      currency: newCountryCurrency.trim().toUpperCase() || "EUR",
      active: true,
    });
    setNotice(`Added country ${created.name} (${created.isoCode}).`);
    setNewCountryName("");
    setNewCountryIso("");
  }

  function handleAddCourseRule(e: React.FormEvent) {
    e.preventDefault();
    if (!ruleCourseName.trim()) return;
    const uni =
      PARTNER_UNIVERSITIES.find((u) => u.id === ruleUniId) ??
      PARTNER_UNIVERSITIES[0];
    const created = addMasterCourse({
      universityId: uni.id,
      universityName: uni.name,
      country: uni.country,
      studyLevel: ruleLevel,
      courseName: ruleCourseName.trim(),
      annualTuition: Number(ruleTuition) || 1450000,
      currency: "INR",
      grossCommissionPercent: Number(ruleGrossPct) || 20,
      partnerSharePercent: Number(rulePartnerPct) || 75,
      active: true,
    });
    setNotice(
      `Added commission rule for ${created.courseName} (${created.grossCommissionPercent}% gross / ${created.partnerSharePercent}% partner).`
    );
    setRuleCourseName("");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Database className="size-5 text-[#6D28D9]" />
              <h1 className="text-xl font-bold text-[#0F172A]">
                {defaultTab === "rules"
                  ? "Master Data Console"
                  : "Applications & Documents"}
              </h1>
            </div>
            <p className="mt-1 text-sm text-[#475569]">
              {defaultTab === "rules"
                ? "Central control for destination countries, universities, courses, tuition fees, and commission agreements."
                : "Manage student applications, single-entry documents, tracked emails, and Google Drive folders."}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              {
                key: "applications",
                label: `Applications (${applications.length})`,
              },
              {
                key: "rules",
                label: `Countries & Commission Rules (${countries.length + masterCourses.length})`,
              },
              { key: "mail", label: `Mail Track (${mailLogs.length})` },
              {
                key: "drive",
                label: `Drive Folders (${applications.length + partners.length})`,
              },
              {
                key: "universities",
                label: `Universities (${PARTNER_UNIVERSITIES.length})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                activeTab === t.key
                  ? "bg-[#6D28D9] text-white shadow-2xs"
                  : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* 1. All Applications Tab */}
      {activeTab === "applications" && (
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Student Applications &amp; Single-Entry Documents
            </h2>
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#475569]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, student, partner..."
                className="h-9 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                  <th className="px-4 py-3.5">Student App ID</th>
                  <th className="px-4 py-3.5">Partner</th>
                  <th className="px-4 py-3.5">Student &amp; University</th>
                  <th className="px-4 py-3.5">Workflow Stage</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F5F3FF]/40">
                    <td className="px-4 py-3.5 font-mono font-bold text-[#5B21B6] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {app.vendorName}
                      </p>
                      <p className="font-mono text-xs text-[#475569]">
                        {app.partnerCode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.universityName} · {app.programName}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="rounded-full bg-[#F5F3FF] border border-[#DDD6FE] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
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
                      <MasterApplicationDrawer
                        application={app}
                        onAdvance={(patch, message) => {
                          updateApplicationStage(app.id, patch);
                          setNotice(message);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Countries, Courses & Commission Agreements */}
      {activeTab === "rules" && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Active Countries */}
            <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-5 overflow-hidden">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
                <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <Globe2 className="size-4 text-[#6D28D9]" />
                  Destination Countries ({countries.length})
                </h2>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {countries.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#0F172A]">
                        {c.name}
                      </span>
                      <span className="ml-2 font-mono text-xs text-[#5B21B6]">
                        {c.isoCode} · {c.currency}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
                      Active
                    </span>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleAddCountry}
                className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 grid grid-cols-12 gap-2"
              >
                <Input
                  value={newCountryName}
                  onChange={(e) => setNewCountryName(e.target.value)}
                  placeholder="Country name"
                  className="col-span-5 h-9 text-xs bg-white"
                  required
                />
                <Input
                  value={newCountryIso}
                  onChange={(e) => setNewCountryIso(e.target.value)}
                  placeholder="ISO (e.g. CA)"
                  maxLength={3}
                  className="col-span-3 h-9 text-xs font-mono bg-white"
                  required
                />
                <Input
                  value={newCountryCurrency}
                  onChange={(e) => setNewCountryCurrency(e.target.value)}
                  placeholder="CAD"
                  maxLength={4}
                  className="col-span-2 h-9 text-xs font-mono bg-white"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="col-span-2 h-9 rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  <Plus className="size-4" />
                </Button>
              </form>
            </div>

            {/* Courses & Commission Rules */}
            <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-7 overflow-hidden">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Course Tuition &amp; Commission Agreements ({masterCourses.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                      <th className="px-4 py-3">University &amp; Course</th>
                      <th className="px-4 py-3">Tuition</th>
                      <th className="px-4 py-3">Gross %</th>
                      <th className="px-4 py-3">Partner Split</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {masterCourses.map((mc) => (
                      <tr key={mc.id} className="hover:bg-[#F5F3FF]/35">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#0F172A]">
                            {mc.courseName}
                          </p>
                          <p className="text-xs text-[#475569]">
                            {mc.universityName} · {mc.studyLevel}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#0F172A]">
                          ₹{mc.annualTuition.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#5B21B6]">
                          {mc.grossCommissionPercent}%
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#166534]">
                          {mc.partnerSharePercent}% to Partner
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={handleAddCourseRule}
                className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 grid grid-cols-1 gap-2 sm:grid-cols-12 items-center"
              >
                <select
                  aria-label="Select university"
                  value={ruleUniId}
                  onChange={(e) => setRuleUniId(e.target.value)}
                  className="sm:col-span-4 h-9 rounded-lg border border-[#94A3B8] bg-white px-2.5 text-xs"
                >
                  {PARTNER_UNIVERSITIES.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <Input
                  value={ruleCourseName}
                  onChange={(e) => setRuleCourseName(e.target.value)}
                  placeholder="Course name"
                  className="sm:col-span-3 h-9 text-xs bg-white"
                  required
                />
                <Input
                  value={ruleLevel}
                  onChange={(e) => setRuleLevel(e.target.value)}
                  placeholder="Level"
                  className="sm:col-span-2 h-9 text-xs bg-white"
                />
                <Input
                  type="number"
                  value={ruleTuition}
                  onChange={(e) => setRuleTuition(e.target.value)}
                  placeholder="Tuition"
                  className="sm:col-span-1 h-9 text-xs font-mono bg-white"
                />
                <Input
                  type="number"
                  value={ruleGrossPct}
                  onChange={(e) => setRuleGrossPct(e.target.value)}
                  title="Gross %"
                  className="sm:col-span-1 h-9 text-xs font-mono bg-white"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="sm:col-span-1 h-9 rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                >
                  <Plus className="size-4" />
                </Button>
                <input
                  type="hidden"
                  value={rulePartnerPct}
                  onChange={(e) => setRulePartnerPct(e.target.value)}
                />
              </form>
            </div>
          </section>
        </div>
      )}

      {/* 3. Mail Track & Auto-CC Tab */}
      {activeTab === "mail" && (
        <MasterMailTrackPanel
          mailLogs={mailLogs}
          applications={applications}
          onSendMail={(payload) => {
            sendMailWithCopy(payload);
            setNotice(
              `Tracked email sent to ${payload.toEmail} with automatic Central Audit CC logged.`
            );
          }}
        />
      )}

      {/* 4. Google Drive Links Tab */}
      {activeTab === "drive" && (
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <FolderOpen className="size-4 text-[#6D28D9]" />
              Shared Google Drive Folder Links (Visible in Master &amp; Vendor Consoles)
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F5F3FF]/40"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                    Student: {app.firstName} {app.lastName} ({app.appRef})
                  </p>
                  <p className="truncate font-mono text-xs text-[#6D28D9]">
                    {app.referenceLink}
                  </p>
                </div>
                <a
                  href={app.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                >
                  Open in Google Drive
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            ))}
            {partners.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F5F3FF]/40"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] font-bold text-[#0F172A]">
                    Partner Agreement: {p.name} ({p.partnerCode})
                  </p>
                  <p className="truncate font-mono text-xs text-[#5B21B6]">
                    {p.agreement.referenceLink}
                  </p>
                </div>
                <a
                  href={p.agreement.referenceLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#C4B5FD] bg-[#F5F3FF] px-3 text-xs font-semibold text-[#5B21B6] hover:bg-[#EDE9FE]"
                >
                  Open Drive Folder
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Universities Tab */}
      {activeTab === "universities" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PARTNER_UNIVERSITIES.map((uni) => (
            <div
              key={uni.id}
              className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#5B21B6]">
                  <Building2 className="size-4" />
                </span>
                <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#334155]">
                  {uni.country}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">{uni.name}</h3>
              <p className="text-xs text-[#475569]">
                {uni.city}, {uni.country} · {uni.tuitionRange}
              </p>
              <p className="text-xs text-[#334155]">
                <strong>Levels:</strong> {uni.levels.join(", ")}
              </p>
              <p className="text-xs text-[#334155]">
                <strong>Intakes:</strong> {uni.intakes.join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MasterApplicationDrawer({
  application,
  onAdvance,
}: {
  application: CrmStudentApplication;
  onAdvance: (
    patch: Partial<
      Pick<CrmStudentApplication, "status" | "workflowStage" | "offerStatus">
    >,
    message: string
  ) => void;
}) {
  const [nextStage, setNextStage] = useState<WorkflowStage>(
    application.workflowStage
  );
  const [nextStatus, setNextStatus] = useState<StudentAppStatus>(
    application.status
  );

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        View &amp; Manage
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[58vw] lg:w-[54vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-md bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-bold text-[#4C1D95]">
              {application.appRef}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-medium text-[#334155] border border-[#CBD5E1]">
              {application.partnerCode} · {application.vendorName}
            </span>
          </div>
          <SheetTitle className="mt-1 text-lg font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#475569]">
            {application.universityName} · {application.programName} ({application.targetIntake}) · Updated {formatDateShort(application.updatedAt)}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-[13px]">
          {/* Stage & Status Control */}
          <div className="rounded-xl border border-[#C4B5FD] bg-[#F5F3FF] p-4 space-y-3">
            <p className="text-xs font-bold text-[#4C1D95]">
              Update Workflow Stage &amp; Application Status
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#1E293B]">
                  Workflow Stage
                </label>
                <select
                  aria-label="Workflow stage"
                  value={nextStage}
                  onChange={(e) => setNextStage(e.target.value as WorkflowStage)}
                  className="h-9 w-full rounded-lg border border-[#94A3B8] bg-white px-2.5 text-xs text-[#0F172A]"
                >
                  {WORKFLOW_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#1E293B]">
                  Application Status
                </label>
                <select
                  aria-label="Application status"
                  value={nextStatus}
                  onChange={(e) =>
                    setNextStatus(e.target.value as StudentAppStatus)
                  }
                  className="h-9 w-full rounded-lg border border-[#94A3B8] bg-white px-2.5 text-xs text-[#0F172A]"
                >
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Resubmit Requested">Resubmit Requested</option>
                  <option value="Verified by GEA-SK">Verified by GEA-SK</option>
                  <option value="Approved Offers">Approved Offers</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <Button
                type="button"
                onClick={() =>
                  onAdvance(
                    { workflowStage: nextStage, status: nextStatus },
                    `Updated ${application.appRef} to "${nextStage}" (${nextStatus}).`
                  )
                }
                className="h-9 rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Apply Update
              </Button>
            </div>
          </div>

          {/* Student & Academic Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-xs">
            <div>
              <p className="text-[#475569]">Passport Number</p>
              <p className="font-mono font-bold text-[#0F172A]">
                {application.passportNumber}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Email &amp; Phone</p>
              <p className="font-semibold text-[#0F172A]">
                {application.studentEmail} · {application.primaryContactNo}
              </p>
            </div>
            <div>
              <p className="text-[#475569]">Highest Qualification</p>
              <p className="font-semibold text-[#0F172A]">
                {application.highestQualification} ({application.marksScore})
              </p>
            </div>
            <div>
              <p className="text-[#475569]">English Proficiency</p>
              <p className="font-semibold text-[#0F172A]">
                {application.englishTestScore || "—"}
              </p>
            </div>
          </div>

          {/* Documents: View in CRM + Open Google Drive */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#0F172A]">
                Student Documents ({application.documents.length})
              </h3>
              <a
                href={application.referenceLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6]"
              >
                Open Google Drive Folder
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
                    <p className="text-xs text-[#475569]">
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
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MasterMailTrackPanel({
  mailLogs,
  applications,
  onSendMail,
}: {
  mailLogs: ReturnType<typeof useCrmStore>["mailLogs"];
  applications: CrmStudentApplication[];
  onSendMail: (
    input: Parameters<ReturnType<typeof useCrmStore>["sendMailWithCopy"]>[0]
  ) => void;
}) {
  const [appId, setAppId] = useState(applications[0]?.id ?? "");
  const [toEmail, setToEmail] = useState("operations@gea-sk.com");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    const app = applications.find((a) => a.id === appId);
    onSendMail({
      applicationId: app?.id,
      appRef: app?.appRef,
      fromRole: "Super Admin",
      fromEmail: "admin@gea-sk.com",
      toRole: "Central (Super Admin & Operation)",
      toEmail: toEmail.trim(),
      subject: subject.trim(),
      bodyPreview: body.trim(),
      ccCentral: true,
    });
    setSubject("");
    setBody("");
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-7 overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Mail className="size-4 text-[#6D28D9]" />
            Mail Communication &amp; Auto-CC Audit Log
          </h2>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {mailLogs.map((m) => (
            <div key={m.id} className="p-4 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F172A]">
                  {m.subject}
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                  {m.status}
                </span>
              </div>
              <p className="text-xs text-[#334155]">{m.bodyPreview}</p>
              <p className="text-[11px] text-[#475569]">
                From: {m.fromRole} ({m.fromEmail}) → To: {m.toEmail}
                {m.ccCentral && m.ccEmail ? ` · Copy: ${m.ccEmail}` : ""} ·{" "}
                {m.sentAt}
              </p>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSend}
        className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-5 space-y-3 text-xs self-start"
      >
        <h3 className="text-sm font-bold text-[#0F172A]">
          Send Tracked Reminder / Notification (Auto-CC)
        </h3>
        <div className="space-y-1">
          <label className="block font-semibold text-[#1E293B]">
            Application Reference
          </label>
          <select
            aria-label="Application reference"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
          >
            {applications.map((a) => (
              <option key={a.id} value={a.id}>
                {a.appRef} — {a.firstName} {a.lastName}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="block font-semibold text-[#1E293B]">
            Recipient Email
          </label>
          <Input
            type="email"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="block font-semibold text-[#1E293B]">Subject</label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Action Required: Review Application GEA-26-P001-SE-0001"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="block font-semibold text-[#1E293B]">Message</label>
          <Input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Reminder note..."
            required
          />
        </div>
        <Button
          type="submit"
          className="h-9 w-full rounded-lg bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
        >
          <Send className="mr-1.5 size-3.5" />
          Send Tracked Email
        </Button>
      </form>
    </div>
  );
}
