"use client";

import React, { useMemo, useState } from "react";
import { Lock, Search } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_AUDIT_LOGS, MOCK_DAILY_REPORTS } from "@/features/audit/mock-audit";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import { ReviewerDetailSheet } from "@/components/common/reviewer-detail-sheet";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { VendorDetailSheet } from "@/components/common/vendor-detail-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateShort, formatDateTime } from "@/lib/utils/format";
import { cn } from "cn";

type ReadTab = "applications" | "vendors" | "verification" | "daily" | "activity";

export function ReadMasterDashboardView() {
  const [activeTab, setActiveTab] = useState<ReadTab>("applications");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const q = query.trim().toLowerCase();

  const filteredApps = useMemo(
    () =>
      MOCK_APPLICATIONS.filter((a) => {
        const matchesStatus =
          statusFilter === "all" || a.status === statusFilter;
        const matchesQuery =
          !q ||
          a.applicationId.toLowerCase().includes(q) ||
          a.vendorCompanyName.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q) ||
          (a.assignedReviewerName ?? "").toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      }),
    [q, statusFilter]
  );

  const filteredVendors = useMemo(
    () =>
      MOCK_VENDORS.filter(
        (v) =>
          !q ||
          v.companyName.toLowerCase().includes(q) ||
          v.vendorCode.toLowerCase().includes(q) ||
          v.primaryContactName.toLowerCase().includes(q) ||
          v.primaryContactEmail.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredReviewers = useMemo(
    () =>
      MOCK_REVIEWERS.filter(
        (r) =>
          !q ||
          r.fullName.toLowerCase().includes(q) ||
          r.reviewerCode.toLowerCase().includes(q) ||
          r.specialization.toLowerCase().includes(q)
      ),
    [q]
  );

  const dailyTotals = useMemo(
    () =>
      MOCK_DAILY_REPORTS.reduce(
        (acc, row) => ({
          submitted: acc.submitted + row.submitted,
          reviewed: acc.reviewed + row.reviewed,
          approved: acc.approved + row.approved,
          clarifications: acc.clarifications + row.clarifications,
          commissionTotal: acc.commissionTotal + row.commissionTotal,
        }),
        {
          submitted: 0,
          reviewed: 0,
          approved: 0,
          clarifications: 0,
          commissionTotal: 0,
        }
      ),
    []
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Read Master"
        badgeText="View Only"
        description="Browse applications, vendor profiles, reviewer queues, daily data, and activity logs."
        actions={
          <div className="flex items-center gap-2">
            {activeTab !== "daily" && activeTab !== "activity" && (
              <div className="relative w-56 sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#5F6368]" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter current view..."
                  className="h-9 rounded-full border-[#E8EAED] bg-white pl-8 text-xs"
                />
              </div>
            )}
            <span className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E8EAED] bg-white px-3.5 text-xs font-medium text-[#5F6368]">
              <Lock className="size-3.5 text-[#1967D2]" />
              Read-Only
            </span>
          </div>
        }
      />

      {/* Clean Segmented Navigation (No KPI Grid) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-full border border-[#E8EAED] bg-white p-1">
          {(
            [
              {
                id: "applications",
                label: `Applications (${MOCK_APPLICATIONS.length})`,
              },
              { id: "vendors", label: `Vendors (${MOCK_VENDORS.length})` },
              {
                id: "verification",
                label: `Verification (${MOCK_REVIEWERS.length})`,
              },
              {
                id: "daily",
                label: `Daily Data (${MOCK_DAILY_REPORTS.length}d)`,
              },
              {
                id: "activity",
                label: `Activity (${MOCK_AUDIT_LOGS.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
                  : "text-[#5F6368] hover:text-[#1F1F1F]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "applications" && (
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "All", value: "all" },
              { label: "Submitted", value: "Submitted" },
              { label: "Under Review", value: "Under Review" },
              { label: "Clarification", value: "Awaiting Clarification" },
              { label: "Approved", value: "Approved" },
            ].map((pill) => (
              <button
                key={pill.value}
                type="button"
                onClick={() => setStatusFilter(pill.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                  statusFilter === pill.value
                    ? "bg-[#1F1F1F] text-white"
                    : "bg-white border border-[#E8EAED] text-[#5F6368] hover:bg-[#F1F3F4]"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 1. Applications Table */}
      {activeTab === "applications" && (
        <div className="crm-card overflow-hidden rounded-xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Vendor &amp; Application</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F4]">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-[#5F6368]"
                    >
                      No matching applications.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((app) => (
                    <tr key={app.applicationId} className="hover:bg-[#F8F9FA]">
                      <td className="px-4 py-3 font-mono font-semibold text-[#1F1F1F] whitespace-nowrap">
                        {app.applicationId}
                      </td>
                      <td className="px-4 py-3 max-w-[280px]">
                        <p className="truncate font-semibold text-[#1F1F1F]">
                          {app.vendorCompanyName}
                        </p>
                        <p className="truncate text-[11px] text-[#5F6368]">
                          {app.title}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#5F6368]">
                        {app.assignedReviewerName ?? "Unassigned"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#5F6368]">
                        {formatDateShort(app.updatedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <ApplicationStatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <RecordDetailSheet
                          application={app}
                          role="read_master"
                          triggerLabel="View"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Vendors Table */}
      {activeTab === "vendors" && (
        <div className="crm-card overflow-hidden rounded-xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Vendor &amp; Contact</th>
                  <th className="px-4 py-3">SWIFT</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3 text-right">Entries</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F4]">
                {filteredVendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-[#F8F9FA]">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1967D2] whitespace-nowrap">
                      {vendor.vendorCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1F1F1F]">
                        {vendor.companyName}
                      </p>
                      <p className="text-[11px] text-[#5F6368]">
                        {vendor.primaryContactName} · {vendor.primaryContactEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#1F1F1F] whitespace-nowrap">
                      {vendor.swiftNumber}
                    </td>
                    <td className="px-4 py-3 text-[#5F6368] whitespace-nowrap">
                      {vendor.assignedReviewerName ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-[#1F1F1F]">
                      {vendor.ledgerRows.length}
                    </td>
                    <td className="px-4 py-3">
                      <NeutralToneBadge
                        label={vendor.accountStatus}
                        tone={vendor.accountStatus === "Active" ? "success" : "warning"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <VendorDetailSheet
                        vendor={vendor}
                        role="read_master"
                        trigger={
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                          >
                            View
                          </Button>
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Verification Team Table */}
      {activeTab === "verification" && (
        <div className="crm-card overflow-hidden rounded-xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Specialization</th>
                  <th className="px-4 py-3 text-right">Active</th>
                  <th className="px-4 py-3 text-right">Completed</th>
                  <th className="px-4 py-3 text-right">Avg SLA</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F4]">
                {filteredReviewers.map((rev) => (
                  <tr key={rev.id} className="hover:bg-[#F8F9FA]">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1967D2] whitespace-nowrap">
                      {rev.reviewerCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1F1F1F]">{rev.fullName}</p>
                      <p className="text-[11px] text-[#5F6368]">{rev.email}</p>
                    </td>
                    <td className="px-4 py-3 text-[#5F6368]">
                      {rev.specialization}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium">
                      {rev.activeAssignments}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-[#137333]">
                      {rev.completedReviews}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#5F6368]">
                      {rev.avgTurnaroundHours}h
                    </td>
                    <td className="px-4 py-3">
                      <NeutralToneBadge
                        label={rev.status}
                        tone={rev.status === "Available" ? "success" : "warning"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ReviewerDetailSheet
                        reviewer={rev}
                        role="read_master"
                        trigger={
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                          >
                            View Queue
                          </Button>
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Daily Operations Data */}
      {activeTab === "daily" && (
        <div className="crm-card overflow-hidden rounded-xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8EAED] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Submitted</th>
                  <th className="px-4 py-3 text-right">Reviewed</th>
                  <th className="px-4 py-3 text-right">Approved</th>
                  <th className="px-4 py-3 text-right">Clarifications</th>
                  <th className="px-5 py-3 text-right">Commission Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F4]">
                {MOCK_DAILY_REPORTS.map((row) => (
                  <tr key={row.date} className="hover:bg-[#F8F9FA]">
                    <td className="px-5 py-3 font-mono font-medium text-[#1F1F1F]">
                      {row.date}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {row.submitted}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#1967D2] font-medium">
                      {row.reviewed}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#137333] font-semibold">
                      {row.approved}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#B06000]">
                      {row.clarifications}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold text-[#1F1F1F]">
                      ${row.commissionTotal.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#E8EAED] bg-[#F8F9FA] font-semibold text-[#1F1F1F]">
                  <td className="px-5 py-3">10-Day Total</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {dailyTotals.submitted}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#1967D2]">
                    {dailyTotals.reviewed}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#137333]">
                    {dailyTotals.approved}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#B06000]">
                    {dailyTotals.clarifications}
                  </td>
                  <td className="px-5 py-3 text-right font-mono">
                    ${dailyTotals.commissionTotal.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 5. Activity Log (Read-Only Oversight) */}
      {activeTab === "activity" && (
        <div className="crm-card overflow-hidden rounded-xl bg-white">
          <div className="divide-y divide-[#F1F3F4]">
            {MOCK_AUDIT_LOGS.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#1F1F1F]">
                      {entry.action}
                    </span>
                    <span className="font-mono text-[#1967D2]">{entry.targetId}</span>
                  </div>
                  <p className="text-xs text-[#5F6368]">
                    {entry.actorName} · {entry.details}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-[#5F6368]">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
