"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { AddReadMasterDialog } from "@/features/users/read-master-manager";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { ReviewerDetailSheet } from "@/components/common/reviewer-detail-sheet";
import { SuccessBanner } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { VendorDetailSheet } from "@/components/common/vendor-detail-sheet";
import { getAdminApplicationColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import type { ReadMasterAccount } from "@/types/crm";
import { cn } from "cn";

type DashboardTab = "applications" | "vendors" | "verification";

export function AdminDashboardView() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("applications");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [readMasterNotice, setReadMasterNotice] = useState<string | null>(null);

  const totalApps = MOCK_APPLICATIONS.length;
  const submittedCount = MOCK_APPLICATIONS.filter(
    (a) => a.status === "Submitted"
  ).length;
  const underReviewCount = MOCK_APPLICATIONS.filter(
    (a) => a.status === "Under Review"
  ).length;
  const clarificationCount = MOCK_APPLICATIONS.filter(
    (a) => a.status === "Awaiting Clarification"
  ).length;
  const approvedCount = MOCK_APPLICATIONS.filter(
    (a) => a.status === "Approved"
  ).length;

  const totalCommissionUsd = MOCK_VENDORS.reduce(
    (sum, vendor) =>
      sum +
      vendor.ledgerRows.reduce(
        (s, r) => s + r.directCommission + r.distributedCommission,
        0
      ),
    0
  );

  function handleReadMasterCreated(account: ReadMasterAccount) {
    setReadMasterNotice(
      `Read Master "${account.fullName}" (${account.email}) created with read-only access.`
    );
  }

  function handleStageClick(filterVal: string) {
    setActiveTab("applications");
    setStatusFilter(filterVal);
  }

  const pipelineStages = [
    {
      label: "Submitted",
      value: "Submitted",
      count: submittedCount,
      barColor: "bg-[#9AA0A6]",
      dotColor: "bg-[#9AA0A6]",
    },
    {
      label: "Under Review",
      value: "Under Review",
      count: underReviewCount,
      barColor: "bg-[#1A73E8]",
      dotColor: "bg-[#1A73E8]",
    },
    {
      label: "Clarification",
      value: "Awaiting Clarification",
      count: clarificationCount,
      barColor: "bg-[#E37400]",
      dotColor: "bg-[#E37400]",
    },
    {
      label: "Approved",
      value: "Approved",
      count: approvedCount,
      barColor: "bg-[#1E8E3E]",
      dotColor: "bg-[#1E8E3E]",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Master Admin"
        description="Onboard vendors, assign reviewers, and track submissions."
        actions={
          <>
            <AddReadMasterDialog onCreated={handleReadMasterCreated} />
            <Button
              render={<Link href="/admin/vendors/new" />}
              className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC]"
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Vendor
            </Button>
          </>
        }
      />

      {readMasterNotice && (
        <SuccessBanner title="Read Master Added" description={readMasterNotice} />
      )}

      {/* Executive Pipeline & Network Overview (Fresh Asymmetric Layout) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="crm-card rounded-xl p-5 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#5F6368]">
                Application Pipeline
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#1F1F1F] tabular-nums">
                {totalApps}{" "}
                <span className="text-xs font-normal text-[#5F6368]">
                  total cases
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleStageClick("all")}
              className="text-xs font-medium text-[#1967D2] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          </div>

          {/* Segmented Horizontal Distribution Bar */}
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
            {pipelineStages.map((stage) => {
              const widthPct = totalApps > 0 ? (stage.count / totalApps) * 100 : 0;
              if (widthPct === 0) return null;
              return (
                <div
                  key={stage.value}
                  style={{ width: `${widthPct}%` }}
                  className={cn("h-full transition-all", stage.barColor)}
                  title={`${stage.label}: ${stage.count}`}
                />
              );
            })}
          </div>

          {/* Clickable Stage Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {pipelineStages.map((stage) => (
              <button
                key={stage.value}
                type="button"
                onClick={() => handleStageClick(stage.value)}
                className={cn(
                  "inline-flex items-center gap-2 text-xs transition-opacity cursor-pointer",
                  statusFilter === stage.value
                    ? "font-semibold text-[#1F1F1F]"
                    : "text-[#5F6368] hover:text-[#1F1F1F]"
                )}
              >
                <span className={cn("size-2 rounded-full", stage.dotColor)} />
                <span>{stage.label}</span>
                <span className="font-mono font-semibold text-[#1F1F1F] tabular-nums">
                  {stage.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Clean 3-Row Operational Snapshot */}
        <div className="crm-card rounded-xl px-5 py-3 lg:col-span-5 divide-y divide-[#F1F3F4] flex flex-col justify-center">
          <button
            type="button"
            onClick={() => setActiveTab("vendors")}
            className="flex items-center justify-between py-2.5 text-left hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Registered Vendors
            </span>
            <span className="font-mono text-sm font-semibold text-[#1F1F1F]">
              {MOCK_VENDORS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("verification")}
            className="flex items-center justify-between py-2.5 text-left hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Verification Reviewers
            </span>
            <span className="font-mono text-sm font-semibold text-[#1F1F1F]">
              {MOCK_REVIEWERS.length}
            </span>
          </button>

          <Link
            href="/admin/settings"
            className="flex items-center justify-between py-2.5 hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Commission &amp; Payment Total
            </span>
            <span className="font-mono text-sm font-semibold text-[#137333]">
              ${totalCommissionUsd.toLocaleString()}
            </span>
          </Link>
        </div>
      </section>

      {/* Unified Workspace Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-[#E8EAED] bg-white p-1">
          {(
            [
              {
                id: "applications",
                label: `Applications (${MOCK_APPLICATIONS.length})`,
              },
              { id: "vendors", label: `Vendors (${MOCK_VENDORS.length})` },
              {
                id: "verification",
                label: `Verification Team (${MOCK_REVIEWERS.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                activeTab === tab.id
                  ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
                  : "text-[#5F6368] hover:text-[#1F1F1F]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          href="/admin/settings"
          className="text-xs font-medium text-[#1967D2] hover:underline"
        >
          Open Admin Profile &amp; Commissions →
        </Link>
      </div>

      {/* Active View */}
      {activeTab === "applications" && (
        <DataTable
          data={MOCK_APPLICATIONS}
          columns={getAdminApplicationColumns()}
          searchPlaceholder="Search ID, vendor, or title..."
          activeTabValue={statusFilter}
          onTabChange={setStatusFilter}
          filterTabs={[
            { label: "All", value: "all" },
            { label: "Submitted", value: "Submitted" },
            { label: "Under Review", value: "Under Review" },
            { label: "Action Required", value: "Awaiting Clarification" },
            { label: "Approved", value: "Approved" },
          ]}
          getRowFilterValue={(row) => row.status}
        />
      )}

      {activeTab === "vendors" && (
        <div className="crm-card overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-[#E8EAED] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#1F1F1F]">
              Registered Vendors
            </h2>
            <Link
              href="/admin/vendors"
              className="text-xs font-medium text-[#1967D2] hover:underline"
            >
              Manage Vendors
            </Link>
          </div>
          <div className="divide-y divide-[#F1F3F4]">
            {MOCK_VENDORS.map((vendor) => (
              <div
                key={vendor.id}
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F8F9FA]"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1967D2]">
                      {vendor.vendorCode}
                    </span>
                    <span className="text-xs font-semibold text-[#1F1F1F]">
                      {vendor.companyName}
                    </span>
                    <NeutralToneBadge
                      label={vendor.accountStatus}
                      tone={vendor.accountStatus === "Active" ? "success" : "warning"}
                    />
                  </div>
                  <p className="text-xs text-[#5F6368]">
                    {vendor.primaryContactName} · {vendor.primaryContactEmail} ·{" "}
                    {vendor.ledgerRows.length} payment entries
                  </p>
                </div>
                <VendorDetailSheet
                  vendor={vendor}
                  role="master_admin"
                  trigger={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 rounded-full border-[#DADCE0] bg-white px-3.5 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                    >
                      Open Profile
                    </Button>
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "verification" && (
        <div className="crm-card overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-[#E8EAED] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#1F1F1F]">
              Verification Reviewers
            </h2>
            <Link
              href="/admin/verification-team"
              className="text-xs font-medium text-[#1967D2] hover:underline"
            >
              Manage Team
            </Link>
          </div>
          <div className="divide-y divide-[#F1F3F4]">
            {MOCK_REVIEWERS.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F8F9FA]"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#1F1F1F]">
                      {rev.fullName}
                    </span>
                    <NeutralToneBadge
                      label={rev.status}
                      tone={rev.status === "Available" ? "success" : "warning"}
                    />
                  </div>
                  <p className="text-xs text-[#5F6368]">
                    {rev.activeAssignments} active · {rev.completedReviews}{" "}
                    completed · Avg {rev.avgTurnaroundHours}h SLA
                  </p>
                </div>
                <ReviewerDetailSheet
                  reviewer={rev}
                  role="master_admin"
                  trigger={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 rounded-full border-[#DADCE0] bg-white px-3.5 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                    >
                      View Queue
                    </Button>
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
