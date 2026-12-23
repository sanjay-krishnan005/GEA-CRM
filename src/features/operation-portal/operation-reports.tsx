"use client";

import React, { useMemo } from "react";
import { BarChart3, Building2, Download, ShieldCheck } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";

export function OperationReportsPortal() {
  const { applications, operationNotes } = useCrmStore();

  const submittedApps = useMemo(
    () => applications.filter((a) => a.status !== "Draft"),
    [applications]
  );

  const totalDocs = submittedApps.reduce((s, a) => s + a.documents.length, 0);
  const verifiedDocs = submittedApps.reduce(
    (s, a) => s + a.documents.filter((d) => d.verifiedByOps).length,
    0
  );
  const openTasks = operationNotes.filter((n) => n.status === "Open").length;

  const byStatus = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of submittedApps) {
      map.set(a.status, (map.get(a.status) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [submittedApps]);

  const byPartner = useMemo(() => {
    const map = new Map<
      string,
      {
        vendorName: string;
        partnerCode: string;
        total: number;
        verified: number;
        resubmit: number;
      }
    >();
    for (const a of submittedApps) {
      const existing = map.get(a.partnerId) ?? {
        vendorName: a.vendorName,
        partnerCode: a.partnerCode,
        total: 0,
        verified: 0,
        resubmit: 0,
      };
      existing.total += 1;
      if (a.status === "Verified by GEA-SK" || a.status === "Approved Offers") {
        existing.verified += 1;
      }
      if (a.status === "Resubmit Requested") {
        existing.resubmit += 1;
      }
      map.set(a.partnerId, existing);
    }
    return Array.from(map.values());
  }, [submittedApps]);

  function handleExportCsv() {
    const header =
      "App Ref,Student,Partner,University,Status,Workflow Stage,Verified Docs,Total Docs";
    const rows = submittedApps.map((a) =>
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Operations Report
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Verification progress, partner volume breakdown, and open follow-ups.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          className="h-9 rounded-lg bg-[#0F766E] px-4 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
        >
          <Download className="mr-1.5 size-3.5" />
          Export CSV
        </Button>
      </div>

      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Submitted Applications</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {submittedApps.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Documents Verified</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {verifiedDocs} / {totalDocs}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Open Follow-ups</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {openTasks}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <BarChart3 className="size-4 text-[#0F766E]" />
              By Verification Status
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] px-5 py-2 text-sm">
            {byStatus.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between py-3"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                  <ShieldCheck className="size-4 text-[#0F766E]" />
                  {status}
                </span>
                <span className="rounded-full bg-[#CCFBF1] px-3 py-0.5 font-mono text-xs font-bold text-[#134E4A]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Building2 className="size-4 text-[#0F766E]" />
              By Partner
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] px-5 py-2 text-sm">
            {byPartner.map((p) => (
              <div
                key={p.partnerCode}
                className="flex items-center justify-between gap-2 py-3"
              >
                <div>
                  <p className="font-semibold text-[#0F172A]">{p.vendorName}</p>
                  <p className="font-mono text-xs text-[#64748B]">
                    {p.partnerCode}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-semibold text-[#0F172A]">
                    Total: {p.total}
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-semibold text-[#166534]">
                    Verified: {p.verified}
                  </span>
                  {p.resubmit > 0 && (
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-semibold text-[#92400E]">
                      Corrections: {p.resubmit}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
