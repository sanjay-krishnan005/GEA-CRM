"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  FilePlus2,
  Plus,
  Receipt,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { MasterExpenseRecord } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

export function MasterExpensesPortal() {
  const { expenses, addExpense } = useCrmStore();
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [date, setDate] = useState("2026-12-20");
  const [particular, setParticular] = useState("");
  const [category, setCategory] =
    useState<MasterExpenseRecord["category"]>("Institution Payout");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"Pending" | "Paid">("Pending");
  const [invoiceRef, setInvoiceRef] = useState("");

  const totalPending = expenses
    .filter((e) => e.status === "Pending")
    .reduce((s, e) => s + e.amount, 0);
  const institutionTotal = expenses
    .filter((e) => e.category === "Institution Payout")
    .reduce((s, e) => s + e.amount, 0);
  const subVendorTotal = expenses
    .filter((e) => e.category === "Sub Vendor Payout")
    .reduce((s, e) => s + e.amount, 0);

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!particular.trim() || !amt || amt <= 0) return;

    const created = addExpense({
      date,
      particular: particular.trim(),
      category,
      amount: amt,
      currency: "INR",
      status,
      invoiceRef: invoiceRef.trim() || undefined,
    });
    setNotice(
      `Expense "${created.particular}" (₹${created.amount.toLocaleString("en-IN")}) recorded under ${created.category}.`
    );
    setParticular("");
    setAmount("");
    setInvoiceRef("");
    setAddOpen(false);
  }

  function handleExportCsv() {
    const header = "Date,Particular,Category,Amount,Currency,Status,Invoice Ref";
    const rows = expenses.map((e) =>
      [
        e.date,
        `"${e.particular.replace(/"/g, '""')}"`,
        e.category,
        e.amount,
        e.currency,
        e.status,
        e.invoiceRef ?? "",
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gea-sk-expenses-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Expenses Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Track Date, Particular, Amount, and Payout Categories (Institution &amp; Sub Vendor Payouts).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportCsv}
            className="h-9 rounded-lg border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="mr-1.5 size-3.5 text-[#2563EB]" />
            Report (CSV)
          </Button>
          <Link
            href="/admin/payments"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <FilePlus2 className="size-3.5 text-[#16A34A]" />
            Add Invoice
          </Link>
          <Button
            type="button"
            onClick={() => setAddOpen(true)}
            className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="mr-1.5 size-4" />
            Add Expense
          </Button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Summary Cards matching Image 2 Expense breakdown */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#FCD34D] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#92400E]">Pending (Pnd)</p>
          <p className="mt-1.5 text-2xl font-bold text-[#92400E] tabular-nums">
            ₹{totalPending.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#93C5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#1E3A8A]">
            Partner Payout · Institution
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E3A8A] tabular-nums">
            ₹{institutionTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#4C1D95]">
            Partner Payout · Sub Vendor
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#4C1D95] tabular-nums">
            ₹{subVendorTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </section>

      {/* Expenses Table (Image 5: Date | Particular | Amount | Invoice Ref) */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Receipt className="size-4 text-[#2563EB]" />
            Expense Ledger ({expenses.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Particular</th>
                <th className="px-5 py-3.5">Payout Category</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Invoice Ref</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#EFF6FF]/40">
                  <td className="px-5 py-3.5 font-medium text-[#0F172A] whitespace-nowrap">
                    {exp.date}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#0F172A]">
                    {exp.particular}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#1D4ED8]">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F172A] whitespace-nowrap">
                    ₹{exp.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#475569]">
                    {exp.invoiceRef || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        exp.status === "Paid"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEF3C7] text-[#92400E]"
                      )}
                    >
                      {exp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#BFDBFE] bg-[#DBEAFE]/60 px-5 py-4">
            <DialogTitle className="text-sm font-bold text-[#1E3A8A]">
              Add Expense Entry
            </DialogTitle>
          </div>
          <form onSubmit={handleAddExpense} className="p-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Date *
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Amount (₹) *
                </label>
                <Input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="24000"
                  required
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Particular *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="e.g. Sub-vendor referral payout — South Zone"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Category *
                </label>
                <select
                  aria-label="Expense category"
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as MasterExpenseRecord["category"]
                    )
                  }
                  className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
                >
                  <option value="Institution Payout">Institution Payout</option>
                  <option value="Sub Vendor Payout">Sub Vendor Payout</option>
                  <option value="Operating Expense">Operating Expense</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-[#1E293B]">
                  Status
                </label>
                <select
                  aria-label="Expense status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "Pending" | "Paid")
                  }
                  className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Invoice Reference (Optional)
              </label>
              <Input
                value={invoiceRef}
                onChange={(e) => setInvoiceRef(e.target.value)}
                placeholder="e.g. EXP-26-015"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#CBD5E1] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Save Expense
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
