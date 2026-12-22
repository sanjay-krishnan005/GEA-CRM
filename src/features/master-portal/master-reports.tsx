"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, Building2, Download, GraduationCap } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";

export function MasterReportsPortal() {
  const { partners, applications, incomes, expenses, invoices } = useCrmStore();
  const [partnerFilter, setPartnerFilter] = useState("all");

  const filteredApps = useMemo(() => {
    if (partnerFilter === "all") return applications;
    return applications.filter((a) => a.partnerId === partnerFilter);
  }, [applications, partnerFilter]);

  const byUniversity = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of filteredApps) {
      map.set(app.universityName, (map.get(app.universityName) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [filteredApps]);

  const byStage = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of filteredApps) {
      map.set(app.workflowStage, (map.get(app.workflowStage) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [filteredApps]);

  const centralTotal = incomes
    .filter((i) => i.stream === "Central")
    .reduce((s, i) => s + i.amount, 0);
  const localTotal =
    incomes
      .filter((i) => i.stream === "Local")
      .reduce((s, i) => s + i.amount, 0) +
    invoices
      .filter((i) => i.paymentStatus === "Reconciled" || i.paymentStatus === "Paid")
      .reduce((s, i) => s + i.amountInvoiced, 0);
  const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0);

  function handleExportCsv() {
    const header =
      "App Ref,Partner Code,Vendor,Student Name,University,Program,Status,Workflow Stage";
    const rows = filteredApps.map((a) =>
      [
        a.appRef,
        a.partnerCode,
        `"${a.vendorName}"`,
        `"${a.firstName} ${a.lastName}"`,
        `"${a.universityName}"`,
        `"${a.programName}"`,
        a.status,
        `"${a.workflowStage}"`,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gea-sk-master-analytics.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Report and Analytics
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Platform-wide application funnel, Partner conversion, Central vs Local income, and Payout summaries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by partner"
            value={partnerFilter}
            onChange={(e) => setPartnerFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs font-medium text-[#0F172A]"
          >
            <option value="all">All Partners</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.partnerCode} — {p.name}
              </option>
            ))}
          </select>
          <Button
            type="button"
            onClick={handleExportCsv}
            className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            <Download className="mr-1.5 size-3.5" />
            Export Analytics CSV
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#C4B5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">Applications</p>
          <p className="mt-1 text-2xl font-bold text-[#4C1D95] tabular-nums">
            {filteredApps.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#86EFAC] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">Central Income</p>
          <p className="mt-1 text-2xl font-bold text-[#166534] tabular-nums">
            ₹{centralTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#A7F3D0] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">Local Income</p>
          <p className="mt-1 text-2xl font-bold text-[#15803D] tabular-nums">
            ₹{localTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FCA5A5] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">Total Expenses</p>
          <p className="mt-1 text-2xl font-bold text-[#991B1B] tabular-nums">
            ₹{expenseTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Building2 className="size-4 text-[#6D28D9]" />
              Applications by University
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0] p-4 text-xs sm:text-[13px]">
            {byUniversity.map(([name, count]) => (
              <div
                key={name}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-semibold text-[#0F172A]">{name}</span>
                <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono font-bold text-[#4C1D95]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <BarChart3 className="size-4 text-[#6D28D9]" />
              Applications by Workflow Stage
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0] p-4 text-xs sm:text-[13px]">
            {byStage.map(([stage, count]) => (
              <div
                key={stage}
                className="flex items-center justify-between py-2.5"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <GraduationCap className="size-3.5 text-[#6D28D9]" />
                  {stage}
                </span>
                <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-mono font-bold text-[#4C1D95]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
