"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Download, TrendingUp } from "lucide-react";
import {
  APPLICATION_ACTIVITY_SERIES,
  MOCK_APPLICATIONS,
} from "@/features/applications/mock-applications";
import { MOCK_DAILY_REPORTS } from "@/features/audit/mock-audit";
import { PageHeader } from "@/components/common/page-header";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { StatusOverviewCard } from "@/components/dashboard/status-overview-card";
import { Button } from "@/components/ui/button";
import type { ChartTimePoint } from "@/types/crm";
import { cn } from "cn";

export function AdminReportsView({ readOnly = false }: { readOnly?: boolean }) {
  const [granularity, setGranularity] = useState<"daily" | "monthly">("daily");

  const dailyChartData = useMemo<ChartTimePoint[]>(
    () =>
      MOCK_DAILY_REPORTS.map((row) => ({
        period: row.date.slice(5),
        submitted: row.submitted,
        underReview: row.reviewed,
        approved: row.approved,
        clarification: row.clarifications,
      })),
    []
  );

  const total = MOCK_APPLICATIONS.length;
  const outcomeRows = [
    {
      label: "Approved",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Approved").length,
      total,
      barColorClass: "bg-[#137333]",
      badgeBgClass: "bg-[#E6F4EA]",
      badgeTextClass: "text-[#137333]",
    },
    {
      label: "Under Review",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Under Review").length,
      total,
      barColorClass: "bg-[#1A73E8]",
      badgeBgClass: "bg-[#E8F0FE]",
      badgeTextClass: "text-[#1967D2]",
    },
    {
      label: "Awaiting Clarification",
      count: MOCK_APPLICATIONS.filter(
        (a) => a.status === "Awaiting Clarification"
      ).length,
      total,
      barColorClass: "bg-[#B06000]",
      badgeBgClass: "bg-[#FEF7E0]",
      badgeTextClass: "text-[#B06000]",
    },
    {
      label: "Rejected",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Rejected").length,
      total,
      barColorClass: "bg-[#C5221F]",
      badgeBgClass: "bg-[#FCE8E6]",
      badgeTextClass: "text-[#C5221F]",
    },
  ];

  function handleExportDailyCsv() {
    const header = "Date,Submitted,Reviewed,Approved,Clarifications,Commission Total USD";
    const lines = MOCK_DAILY_REPORTS.map(
      (r) =>
        `${r.date},${r.submitted},${r.reviewed},${r.approved},${r.clarifications},${r.commissionTotal}`
    );
    const blob = new Blob([`${header}\n${lines.join("\n")}\n`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "GEA-SK_Daily_Operations_Report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Daily Data"
        description="Daily operational activity, verification throughput, and commission totals."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#E8EAED] bg-white p-1">
              <button
                type="button"
                onClick={() => setGranularity("daily")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  granularity === "daily"
                    ? "bg-[#E8F0FE] text-[#1967D2]"
                    : "text-[#5F6368] hover:text-[#1F1F1F]"
                )}
              >
                Daily Data
              </button>
              <button
                type="button"
                onClick={() => setGranularity("monthly")}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  granularity === "monthly"
                    ? "bg-[#E8F0FE] text-[#1967D2]"
                    : "text-[#5F6368] hover:text-[#1F1F1F]"
                )}
              >
                Monthly Overview
              </button>
            </div>
            {!readOnly && (
              <Button
                type="button"
                variant="outline"
                onClick={handleExportDailyCsv}
                className="h-9 rounded-full border-[#DADCE0] bg-white px-3.5 text-xs font-medium text-[#3C4043] hover:bg-[#F1F3F4] cursor-pointer"
              >
                <Download className="mr-1.5 size-3.5" />
                Export CSV
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {granularity === "daily" ? (
            <ActivityChart
              title="Daily Submission & Approval Activity"
              subtitle="Last 10 days across all vendor accounts"
              data={dailyChartData}
              variant="bar"
            />
          ) : (
            <ActivityChart
              title="Six-Month Throughput"
              subtitle="Submitted vs. approved dossiers"
              data={APPLICATION_ACTIVITY_SERIES}
              variant="bar"
            />
          )}
        </div>
        <div className="lg:col-span-5">
          <StatusOverviewCard
            title="Outcome Distribution"
            subtitle="Across current 2026 application cycle"
            rows={outcomeRows}
          />
        </div>
      </div>

      {/* Daily Data Breakdown Table */}
      <div className="crm-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#E8EAED] px-5 py-4">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-[#1A73E8]" />
            <div>
              <h3 className="text-sm font-semibold text-[#1F1F1F]">
                Daily Operational Log
              </h3>
              <p className="text-xs text-[#5F6368]">
                Day-by-day applications submitted, reviewed, approved, and commission payment volume
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-3 py-1 text-[11px] font-medium text-[#137333]">
            <TrendingUp className="size-3" />
            $
            {MOCK_DAILY_REPORTS.reduce((s, r) => s + r.commissionTotal, 0).toLocaleString()}{" "}
            10-Day Total
          </span>
        </div>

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
                  <td className="px-4 py-3 text-right tabular-nums text-[#1F1F1F]">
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
          </table>
        </div>
      </div>
    </div>
  );
}
