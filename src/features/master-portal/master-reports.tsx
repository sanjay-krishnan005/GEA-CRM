"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Download,
  GraduationCap,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { MasterIncomeRecord } from "@/features/crm-store/crm-types";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

export function MasterReportsPortal() {
  const {
    partners,
    applications,
    incomes,
    expenses,
    invoices,
    addIncome,
    updateIncomeStatus,
    deleteIncome,
  } = useCrmStore();
  const [partnerFilter, setPartnerFilter] = useState("all");
  const [streamFilter, setStreamFilter] = useState<"ALL" | "Central" | "Local">(
    "ALL"
  );
  const [incomePage, setIncomePage] = useState(1);
  const [incomePageSize, setIncomePageSize] = useState(10);
  const [addIncomeOpen, setAddIncomeOpen] = useState(false);
  const [incDate, setIncDate] = useState("2026-12-20");
  const [incParticular, setIncParticular] = useState("");
  const [incStream, setIncStream] = useState<MasterIncomeRecord["stream"]>("Central");
  const [incAmount, setIncAmount] = useState("");
  const [incStatus, setIncStatus] = useState<MasterIncomeRecord["status"]>("Received");
  const [notice, setNotice] = useState<string | null>(null);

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

  const filteredIncomes = useMemo(() => {
    if (streamFilter === "ALL") return incomes;
    return incomes.filter((i) => i.stream === streamFilter);
  }, [incomes, streamFilter]);

  const { slice: pagedIncomes, safePage: safeIncomePage } = paginateItems(
    filteredIncomes,
    incomePage,
    incomePageSize
  );

  function openAddIncomeDialog() {
    setIncDate(new Date().toISOString().slice(0, 10));
    setIncParticular("");
    setIncStream("Central");
    setIncAmount("");
    setIncStatus("Received");
    setAddIncomeOpen(true);
  }

  function handleAddIncome(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(incAmount);
    if (!incParticular.trim() || !amt || amt <= 0) return;
    const created = addIncome({
      date: incDate,
      particular: incParticular.trim(),
      stream: incStream,
      amount: amt,
      currency: "INR",
      status: incStatus,
    });
    setNotice(
      `Recorded ${created.stream} income "${created.particular}" (₹${created.amount.toLocaleString("en-IN")}).`
    );
    setIncParticular("");
    setIncAmount("");
    setAddIncomeOpen(false);
  }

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Reports &amp; Analytics
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Application funnel, partner conversion, central vs local income, and payouts.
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
            variant="outline"
            onClick={openAddIncomeDialog}
            className="h-9 rounded-lg border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#F9FAFB] cursor-pointer"
          >
            <Plus className="mr-1.5 size-3.5 text-[#6D28D9]" />
            Record Income
          </Button>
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

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Applications</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {filteredApps.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Central Income</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{centralTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Local Income</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{localTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Total Expenses</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{expenseTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Building2 className="size-4 text-[#6D28D9]" />
              Applications by University
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] p-4 text-xs sm:text-[13px]">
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

        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <BarChart3 className="size-4 text-[#6D28D9]" />
              Applications by Workflow Stage
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] p-4 text-xs sm:text-[13px]">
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

      {/* Income Ledger (Central & Local Streams) */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Wallet className="size-4 text-[#6D28D9]" />
            Income Ledger ({filteredIncomes.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "Central", "Local"] as const).map((stream) => (
              <button
                key={stream}
                type="button"
                onClick={() => {
                  setStreamFilter(stream);
                  setIncomePage(1);
                }}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  streamFilter === stream
                    ? "bg-[#6D28D9] text-white"
                    : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                )}
              >
                {stream === "ALL" ? "All Streams" : `${stream} Income`}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Stream</th>
                <th className="px-4 py-3">Particular</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedIncomes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-sm text-[#475569]"
                  >
                    No income entries recorded for this stream yet.
                  </td>
                </tr>
              ) : (
                pagedIncomes.map((inc) => (
                  <tr key={inc.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-[#334155]">
                      {inc.date}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-medium",
                          inc.stream === "Central"
                            ? "bg-[#EDE9FE] text-[#5B21B6]"
                            : "bg-[#E8F0FE] text-[#1967D2]"
                        )}
                      >
                        {inc.stream}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">
                      {inc.particular}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      ₹{inc.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          inc.status === "Received"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEF3C7] text-[#92400E]"
                        )}
                      >
                        {inc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      {inc.status === "Pending" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            updateIncomeStatus(inc.id, "Received");
                            setNotice(`Marked "${inc.particular}" as Received.`);
                          }}
                          className="h-7 rounded-lg border-[#86EFAC] bg-[#ECFDF5] px-2.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
                        >
                          Mark Received
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Delete ${inc.particular}`}
                        onClick={() => {
                          deleteIncome(inc.id);
                          setNotice(`Removed income "${inc.particular}".`);
                        }}
                        className="h-7 rounded-lg border-[#FCA5A5] px-2.5 text-xs text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalItems={filteredIncomes.length}
          page={safeIncomePage}
          pageSize={incomePageSize}
          onPageChange={setIncomePage}
          onPageSizeChange={setIncomePageSize}
        />
      </section>

      {/* Record Income Dialog */}
      <Dialog open={addIncomeOpen} onOpenChange={setAddIncomeOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Record Income Entry
            </DialogTitle>
          </div>
          <form onSubmit={handleAddIncome} className="p-6 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Date *
                </label>
                <Input
                  type="date"
                  value={incDate}
                  onChange={(e) => setIncDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Amount (₹) *
                </label>
                <Input
                  type="number"
                  min={1}
                  value={incAmount}
                  onChange={(e) => setIncAmount(e.target.value)}
                  placeholder="50000"
                  required
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Income Stream *
                </label>
                <select
                  value={incStream}
                  onChange={(e) =>
                    setIncStream(e.target.value as MasterIncomeRecord["stream"])
                  }
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="Central">Central (University)</option>
                  <option value="Local">Local (Partner / Service)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Status
                </label>
                <select
                  value={incStatus}
                  onChange={(e) =>
                    setIncStatus(e.target.value as MasterIncomeRecord["status"])
                  }
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="Received">Received</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Particular / Source *
              </label>
              <Input
                value={incParticular}
                onChange={(e) => setIncParticular(e.target.value)}
                placeholder="e.g. KTH University Commission Tranche"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddIncomeOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-5 font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Income
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
