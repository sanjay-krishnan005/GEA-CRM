"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Plus } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { PageHeader } from "@/components/common/page-header";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import { getVendorApplicationColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export function VendorDashboardView() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const vendor = MOCK_VENDORS[0];
  const vendorApps = MOCK_APPLICATIONS.filter((app) => app.vendorId === "vnd-001");
  const totalApps = vendorApps.length;

  const draftCount = vendorApps.filter((a) => a.status === "Draft").length;
  const submittedCount = vendorApps.filter((a) => a.status === "Submitted").length;
  const underReviewCount = vendorApps.filter(
    (a) => a.status === "Under Review"
  ).length;
  const actionRequiredApps = vendorApps.filter(
    (a) => a.status === "Awaiting Clarification"
  );
  const approvedCount = vendorApps.filter((a) => a.status === "Approved").length;

  const totalCommission = vendor.ledgerRows.reduce(
    (sum, r) => sum + r.commission,
    0
  );

  const stages = [
    {
      label: "Draft",
      value: "Draft",
      count: draftCount,
      barColor: "bg-[#DADCE0]",
      dotColor: "bg-[#9AA0A6]",
    },
    {
      label: "Submitted",
      value: "Submitted",
      count: submittedCount,
      barColor: "bg-[#9AA0A6]",
      dotColor: "bg-[#5F6368]",
    },
    {
      label: "Under Review",
      value: "Under Review",
      count: underReviewCount,
      barColor: "bg-[#1A73E8]",
      dotColor: "bg-[#1A73E8]",
    },
    {
      label: "Action Required",
      value: "Awaiting Clarification",
      count: actionRequiredApps.length,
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
        title="Welcome back"
        description="Submit applications, respond to clarifications, and manage your commission profile."
        actions={
          <Button
            render={<Link href="/vendor/applications/new" />}
            className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC]"
          >
            <Plus className="mr-1.5 size-3.5" />
            Create Application
          </Button>
        }
      />

      {/* Executive Application Progress + Account Summary Strip */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="crm-card rounded-xl p-5 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#5F6368]">
                My Application Pipeline
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#1F1F1F] tabular-nums">
                {totalApps}{" "}
                <span className="text-xs font-normal text-[#5F6368]">
                  submissions
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="text-xs font-medium text-[#1967D2] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          </div>

          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
            {stages.map((stage) => {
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

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {stages.map((stage) => (
              <button
                key={stage.value}
                type="button"
                onClick={() => setStatusFilter(stage.value)}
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

        {/* Clean 3-Row Vendor Account Snapshot */}
        <div className="crm-card rounded-xl px-5 py-3 lg:col-span-5 divide-y divide-[#F1F3F4] flex flex-col justify-center">
          <button
            type="button"
            onClick={() => setStatusFilter("Awaiting Clarification")}
            className="flex items-center justify-between py-2.5 text-left hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Action Required
            </span>
            <span
              className={cn(
                "font-mono text-sm font-semibold",
                actionRequiredApps.length > 0
                  ? "text-[#B06000]"
                  : "text-[#1F1F1F]"
              )}
            >
              {actionRequiredApps.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("Draft")}
            className="flex items-center justify-between py-2.5 text-left hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Saved Drafts
            </span>
            <span className="font-mono text-sm font-semibold text-[#1F1F1F]">
              {draftCount}
            </span>
          </button>

          <Link
            href="/vendor/profile"
            className="flex items-center justify-between py-2.5 hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Commission Total (Profile)
            </span>
            <span className="font-mono text-sm font-semibold text-[#137333]">
              ${totalCommission.toLocaleString()}
            </span>
          </Link>
        </div>
      </section>

      {/* Optional single compact clarification alert if an action is pending */}
      {actionRequiredApps.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FCE8B2] bg-[#FEF7E0] px-4 py-3 text-xs text-[#B06000]">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="size-4 shrink-0" />
            <span className="truncate">
              <strong>{actionRequiredApps[0].applicationId}:</strong>{" "}
              {actionRequiredApps[0].clarificationNote}
            </span>
          </div>
          <RecordDetailSheet
            application={actionRequiredApps[0]}
            role="vendor"
            triggerLabel="Review & Update"
          />
        </div>
      )}

      {/* Single Clean Filterable Applications Table */}
      <DataTable
        title="My Applications"
        data={vendorApps}
        columns={getVendorApplicationColumns()}
        searchPlaceholder="Search ID or title..."
        activeTabValue={statusFilter}
        onTabChange={setStatusFilter}
        filterTabs={[
          { label: "All", value: "all" },
          { label: "Draft", value: "Draft" },
          { label: "Submitted", value: "Submitted" },
          { label: "Under Review", value: "Under Review" },
          { label: "Action Required", value: "Awaiting Clarification" },
          { label: "Approved", value: "Approved" },
        ]}
        getRowFilterValue={(row) => row.status}
      />
    </div>
  );
}
