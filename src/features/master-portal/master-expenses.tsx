"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { MasterExpenseRecord } from "@/features/crm-store/crm-types";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

export function MasterExpensesPortal() {
  const { expenses, addExpense, updateExpense, updateExpenseStatus, deleteExpense } =
    useCrmStore();

  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | MasterExpenseRecord["category"]
  >("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [addOpen, setAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<MasterExpenseRecord | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [date, setDate] = useState("2026-12-20");
  const [particular, setParticular] = useState("");
  const [category, setCategory] =
    useState<MasterExpenseRecord["category"]>("Operating Expense");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"Pending" | "Paid">("Pending");
  const [invoiceRef, setInvoiceRef] = useState("");

  const operatingTotal = expenses
    .filter((e) => e.category === "Operating Expense")
    .reduce((s, e) => s + e.amount, 0);
  const institutionTotal = expenses
    .filter((e) => e.category === "Institution Payout")
    .reduce((s, e) => s + e.amount, 0);
  const subVendorTotal = expenses
    .filter((e) => e.category === "Sub Vendor Payout")
    .reduce((s, e) => s + e.amount, 0);

  const filteredExpenses = useMemo(() => {
    if (categoryFilter === "ALL") return expenses;
    return expenses.filter((e) => e.category === categoryFilter);
  }, [expenses, categoryFilter]);

  const { slice: pagedExpenses, safePage } = paginateItems(
    filteredExpenses,
    page,
    pageSize
  );

  function openAddDialog() {
    setEditingExpense(null);
    setDate(new Date().toISOString().slice(0, 10));
    setParticular("");
    setCategory("Operating Expense");
    setAmount("");
    setStatus("Pending");
    setInvoiceRef("");
    setAddOpen(true);
  }

  function openEditDialog(exp: MasterExpenseRecord) {
    setEditingExpense(exp);
    setDate(exp.date);
    setParticular(exp.particular);
    setCategory(exp.category);
    setAmount(String(exp.amount));
    setStatus(exp.status);
    setInvoiceRef(exp.invoiceRef ?? "");
    setAddOpen(true);
  }

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!particular.trim() || !amt || amt <= 0) return;

    if (editingExpense) {
      updateExpense(editingExpense.id, {
        date,
        particular: particular.trim(),
        category,
        amount: amt,
        status,
        invoiceRef: invoiceRef.trim() || undefined,
      });
      setNotice(`Updated "${particular.trim()}".`);
    } else {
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
        `Recorded "${created.particular}" (₹${created.amount.toLocaleString("en-IN")}) under ${created.category}.`
      );
    }
    setEditingExpense(null);
    setParticular("");
    setAmount("");
    setInvoiceRef("");
    setAddOpen(false);
  }

  function handleExportCsv() {
    const header = "Date,Particular,Category,Amount,Currency,Status,Reference";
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Expenses &amp; Payouts
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Operating costs, institution fee transfers, and partner payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportCsv}
            className="h-9 rounded-lg border-[#E5E7EB] bg-white px-3.5 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="mr-1.5 size-3.5 text-[#6D28D9]" />
            Export CSV
          </Button>
          <Button
            type="button"
            onClick={openAddDialog}
            className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            <Plus className="mr-1.5 size-4" />
            Add Expense / Payout
          </Button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Grouped Category Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Operating Expenses</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{operatingTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Institution Payouts (Universities)</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{institutionTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Sub-Vendor Payouts (Partners)</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{subVendorTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "ALL", label: `All (${expenses.length})` },
            { key: "Operating Expense", label: "Operating Expenses" },
            { key: "Institution Payout", label: "Institution Payouts" },
            { key: "Sub Vendor Payout", label: "Sub-Vendor Payouts" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setCategoryFilter(tab.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              categoryFilter === tab.key
                ? "bg-[#6D28D9] text-white"
                : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F8FAFC]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Receipt className="size-4 text-[#6D28D9]" />
            Expense &amp; Payout Entries ({filteredExpenses.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Particular / Description</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedExpenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No expenses or payouts match this category yet.
                  </td>
                </tr>
              ) : (
                pagedExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-[#334155]">
                    {exp.date}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#334155]">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {exp.particular}
                    </p>
                    {exp.invoiceRef && (
                      <p className="font-mono text-xs text-[#64748B]">
                        Ref: {exp.invoiceRef}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-[#0F172A] whitespace-nowrap">
                    ₹{exp.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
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
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    {exp.status === "Pending" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          updateExpenseStatus(exp.id, "Paid");
                          setNotice(`Marked "${exp.particular}" as Paid.`);
                        }}
                        className="h-8 rounded-lg border-[#86EFAC] bg-[#ECFDF5] px-2.5 text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7] cursor-pointer"
                      >
                        Mark Paid
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Edit ${exp.particular}`}
                      onClick={() => openEditDialog(exp)}
                      className="h-8 rounded-lg border-[#E5E7EB] px-2.5 text-xs text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Delete ${exp.particular}`}
                      onClick={() => {
                        deleteExpense(exp.id);
                        setNotice(`Removed expense "${exp.particular}".`);
                      }}
                      className="h-8 rounded-lg border-[#FCA5A5] px-2.5 text-xs text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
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
          totalItems={filteredExpenses.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Add / Edit Expense Dialog */}
      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open);
          if (!open) setEditingExpense(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              {editingExpense ? "Edit Expense or Payout" : "Add Expense or Payout"}
            </DialogTitle>
          </div>
          <form onSubmit={handleAddExpense} className="p-6 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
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
                <label className="block text-xs font-semibold text-[#334155]">
                  Amount (₹) *
                </label>
                <Input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="15000"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as MasterExpenseRecord["category"]
                  )
                }
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                <option value="Operating Expense">
                  Operating Expense (Office, Travel, Events)
                </option>
                <option value="Institution Payout">
                  Institution Payout (University Transfer)
                </option>
                <option value="Sub Vendor Payout">
                  Sub Vendor Payout (Partner Payout)
                </option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Particular / Description *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="e.g. Education Fair Travel or KTH Fee Remittance"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Payment Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "Pending" | "Paid")
                  }
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Reference (Optional)
                </label>
                <Input
                  value={invoiceRef}
                  onChange={(e) => setInvoiceRef(e.target.value)}
                  placeholder="Receipt / UTR #"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-5 font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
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
