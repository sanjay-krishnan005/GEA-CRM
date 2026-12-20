"use client";

import React, { useMemo } from "react";
import { BarChart3, Download, ShieldCheck } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";

export function OperationReportsPortal() {
  const { applications, operationNotes } = useCrmStore();

  const totalDocs = applications.reduce(
    (s, a) => s + a.documents.length,
    0
  );
  const verifiedDocs = applications.reduce(
    (s, a) => s + a.documents.filter((d) => d.verifiedByOps).length,
    0
  );
  const openTasks = operationNotes.filter((n) => n.status === "Open").length;

  const byStatus = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of applications) {
      map.set(a.status, (map.get(a.status) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [applications]);

  function handleExportCsv() {
    const header =
      "App Ref,Student,Vendor,University,Status,Workflow Stage,Verified Docs,Total Docs";
    const rows = applications.map((a) =>
      [
        a.appRef,
        `"${a.firstName} ${a.lastName}"`,
        `"${a.vendorName}"`,
        `"${a.universityName}"`,
        a.status,
        `"${a.workflowStage}"`,
        a.documents.filter((d) => d.verifiedByOps).length,
        a.documents.length,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gea-sk-operational-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Operational Report
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Verification throughput, document clearance status, and active follow-up metrics.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
        >
          <Download className="mr-1.5 size-3.5" />
          Export Operational CSV
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#93C5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Total Applications Tracked
          </p>
          <p className="mt-1 text-2xl font-bold text-[#1E3A8A] tabular-nums">
            {applications.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#86EFAC] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Documents Verified
          </p>
          <p className="mt-1 text-2xl font-bold text-[#166534] tabular-nums">
            {verifiedDocs} / {totalDocs}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FCD34D] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#92400E]">
            Open Follow-up Tasks
          </p>
          <p className="mt-1 text-2xl font-bold text-[#92400E] tabular-nums">
            {openTasks}
          </p>
        </div>
      </section>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <BarChart3 className="size-4 text-[#2563EB]" />
            Verification Status Breakdown
          </h2>
        </div>
        <div className="divide-y divide-[#E2E8F0] p-4 text-xs sm:text-[13px]">
          {byStatus.map(([status, count]) => (
            <div
              key={status}
              className="flex items-center justify-between py-2.5"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                <ShieldCheck className="size-4 text-[#2563EB]" />
                {status}
              </span>
              <span className="rounded-full bg-[#DBEAFE] px-3 py-0.5 font-mono font-bold text-[#1E3A8A]">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
