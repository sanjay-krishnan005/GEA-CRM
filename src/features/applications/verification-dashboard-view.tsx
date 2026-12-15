"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileSearch } from "lucide-react";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { getVerificationCaseColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export function VerificationDashboardView() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const anonymizedCases = getAssignedAnonymizedCases();

  const totalCases = anonymizedCases.length;
  const submittedCount = anonymizedCases.filter(
    (c) => c.status === "Submitted"
  ).length;
  const inProgressCount = anonymizedCases.filter(
    (c) => c.status === "Under Review"
  ).length;
  const clarificationCount = anonymizedCases.filter(
    (c) => c.status === "Awaiting Clarification"
  ).length;
  const approvedCount = anonymizedCases.filter(
    (c) => c.status === "Approved"
  ).length;
  const pendingTotal = submittedCount + inProgressCount;

  const stages = [
    {
      label: "Waiting",
      value: "Submitted",
      count: submittedCount,
      barColor: "bg-[#9AA0A6]",
      dotColor: "bg-[#9AA0A6]",
    },
    {
      label: "In Progress",
      value: "Under Review",
      count: inProgressCount,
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
        title="Verification Workspace"
        confidentialityNote="Vendor identities hidden"
        actions={
          <Button
            render={<Link href="/verification/pending-reviews" />}
            className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC]"
          >
            <FileSearch className="mr-1.5 size-3.5" />
            Open Review Workbench
          </Button>
        }
      />

      {/* Executive Review Queue Progress + Snapshot Strip */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="crm-card rounded-xl p-5 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#5F6368]">
                Assigned Anonymized Queue
              </p>
              <p className="mt-0.5 text-2xl font-semibold tracking-tight text-[#1F1F1F] tabular-nums">
                {totalCases}{" "}
                <span className="text-xs font-normal text-[#5F6368]">
                  assigned cases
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
              const widthPct = totalCases > 0 ? (stage.count / totalCases) * 100 : 0;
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

        <div className="crm-card rounded-xl px-5 py-3 lg:col-span-5 divide-y divide-[#F1F3F4] flex flex-col justify-center">
          <Link
            href="/verification/pending-reviews"
            className="flex items-center justify-between py-2.5 hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Ready for Your Decision
            </span>
            <span className="font-mono text-sm font-semibold text-[#1967D2]">
              {pendingTotal}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setStatusFilter("Awaiting Clarification")}
            className="flex items-center justify-between py-2.5 text-left hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Waiting Applicant Reply
            </span>
            <span className="font-mono text-sm font-semibold text-[#B06000]">
              {clarificationCount}
            </span>
          </button>

          <Link
            href="/verification/approved"
            className="flex items-center justify-between py-2.5 hover:bg-[#F8F9FA] rounded-lg px-2 -mx-2 transition-colors"
          >
            <span className="text-xs font-medium text-[#5F6368]">
              Approved Cases
            </span>
            <span className="font-mono text-sm font-semibold text-[#137333]">
              {approvedCount}
            </span>
          </Link>
        </div>
      </section>

      {/* Clean Filterable Anonymized Queue Table */}
      <DataTable
        title="Applications to Review"
        data={anonymizedCases}
        columns={getVerificationCaseColumns()}
        searchPlaceholder="Search case ID or anonymized ref..."
        activeTabValue={statusFilter}
        onTabChange={setStatusFilter}
        filterTabs={[
          { label: "All", value: "all" },
          { label: "Waiting", value: "Submitted" },
          { label: "In Progress", value: "Under Review" },
          { label: "Clarification", value: "Awaiting Clarification" },
          { label: "Approved", value: "Approved" },
          { label: "Rejected", value: "Rejected" },
        ]}
        getRowFilterValue={(row) => row.status}
      />
    </div>
  );
}
