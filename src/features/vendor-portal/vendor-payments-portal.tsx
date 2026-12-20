"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  FileUp,
  Plus,
  Receipt,
} from "lucide-react";
import type { StudentInvoiceRecord } from "@/features/crm-store/crm-types";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

const STATUS_BADGE: Record<string, string> = {
  "Pending Reconciliation": "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]",
  "Partially Paid": "bg-[#DBEAFE] text-[#1E40AF] border border-[#BFDBFE]",
  Reconciled: "bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]",
  Paid: "bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]",
};

export function VendorPaymentsPortal() {
  const { activePartner, invoices, addStudentInvoice } = useVendorPortal();

  const [addOpen, setAddOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] =
    useState<StudentInvoiceRecord | null>(null);

  // Add Invoice modal fields matching exact client columns: Date, Particular, Amount, Invoice PDF
  const [invoiceDate, setInvoiceDate] = useState("2026-12-20");
  const [particular, setParticular] = useState("");
  const [amount, setAmount] = useState("");
  const [invoicePdfName, setInvoicePdfName] = useState("");
  const [invoicePdfUrl, setInvoicePdfUrl] = useState<string | undefined>(
    undefined
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const totalAmount = invoices.reduce((sum, i) => sum + i.amountInvoiced, 0);
  const reconciledCount = invoices.filter(
    (i) => i.paymentStatus === "Reconciled" || i.paymentStatus === "Paid"
  ).length;

  function handlePdfSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setInvoicePdfName(file.name);
    setInvoicePdfUrl(URL.createObjectURL(file));
    setFormError(null);
  }

  function handleAddInvoice(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsedAmount = Number(amount);
    if (!invoiceDate || !particular.trim() || !parsedAmount || parsedAmount <= 0) {
      setFormError("Please enter Date, Particular, and a valid Amount.");
      return;
    }
    if (!invoicePdfName.trim()) {
      setFormError("Please upload the Invoice PDF file.");
      return;
    }

    const created = addStudentInvoice({
      invoiceDate,
      particular: particular.trim(),
      amountInvoiced: parsedAmount,
      invoicePdfName: invoicePdfName.trim(),
      invoicePdfUrl,
    });

    setNotice(
      `Invoice ${created.invoiceNumber} (${created.invoicePdfName}) uploaded and synced to Master Admin.`
    );
    setParticular("");
    setAmount("");
    setInvoicePdfName("");
    setInvoicePdfUrl(undefined);
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#0F172A]">
              Payment and Invoices
            </h1>
            <span className="rounded-full border border-[#93C5FD] bg-[#DBEAFE] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1E3A8A]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#334155]">
            Upload student fee invoices (PDF) by Date, Particular, and Amount. Master Admin reviews and reconciles them automatically.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setFormError(null);
            setAddOpen(true);
          }}
          className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#1D4ED8] cursor-pointer shrink-0"
        >
          <Plus className="mr-1.5 size-4" />
          Add Invoice
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Summary Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#93C5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#334155]">
              Total Invoices Uploaded
            </p>
            <p className="mt-1 text-2xl font-bold text-[#1E3A8A] tabular-nums">
              {invoices.length}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <Receipt className="size-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#A7F3D0] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#334155]">
              Total Invoice Amount
            </p>
            <p className="mt-1 text-2xl font-bold text-[#14532D] tabular-nums">
              ₹{totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#16A34A] text-white">
            <CreditCard className="size-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#FCD34D] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#334155]">
              Reconciled Invoices
            </p>
            <p className="mt-1 text-2xl font-bold text-[#92400E] tabular-nums">
              {reconciledCount} / {invoices.length}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#D97706] text-white">
            <FileText className="size-5" />
          </div>
        </div>
      </section>

      {/* Invoices Table: Date | Particular | Amount | Add Invoice (View Uploaded PDF) */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Uploaded Invoices
          </h2>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setFormError(null);
              setAddOpen(true);
            }}
            className="h-8 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="mr-1 size-3.5" />
            Add Invoice
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Particular</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Invoice PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No invoices uploaded yet. Click &quot;+ Add Invoice&quot; to upload a PDF invoice.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-[#EFF6FF]/50 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-[#0F172A] whitespace-nowrap text-xs sm:text-[13px]">
                      {inv.invoiceDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0F172A] text-xs sm:text-[13px]">
                        {inv.particular}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {inv.invoiceNumber}
                        {inv.appRef ? ` · ${inv.appRef}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-[#0F172A] whitespace-nowrap text-xs sm:text-[13px]">
                      ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                          STATUS_BADGE[inv.paymentStatus] ??
                            "bg-[#E2E8F0] text-[#1E293B]"
                        )}
                      >
                        {inv.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewInvoice(inv)}
                        className="h-8 rounded-lg border-[#93C5FD] bg-[#EFF6FF] px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                      >
                        <FileText className="mr-1.5 size-3.5" />
                        {inv.invoicePdfName}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Invoice Modal: Only Date, Particular, Amount, Upload Invoice PDF */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#BFDBFE] bg-[#DBEAFE]/60 px-5 py-4">
            <DialogTitle className="text-sm font-bold text-[#1E3A8A]">
              Add Invoice
            </DialogTitle>
          </div>
          <form onSubmit={handleAddInvoice} className="p-5 space-y-4">
            {formError && (
              <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1E293B]">
                Date *
              </label>
              <Input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                required
                className="h-9"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1E293B]">
                Particular *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="e.g. Tuition Fee Invoice — Aarav Deshmukh"
                required
                className="h-9"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1E293B]">
                Amount (₹) *
              </label>
              <Input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 25000"
                required
                className="h-9 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#1E293B]">
                Upload Invoice (PDF) *
              </label>
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#93C5FD] bg-[#EFF6FF]/60 px-4 py-5 text-center cursor-pointer hover:bg-[#DBEAFE]/50 transition-colors">
                <FileUp className="size-6 text-[#2563EB]" />
                <p className="mt-1.5 text-xs font-semibold text-[#1E3A8A]">
                  {invoicePdfName ? invoicePdfName : "Click to choose Invoice PDF"}
                </p>
                <p className="mt-0.5 text-[11px] text-[#475569]">
                  PDF or image scan (click filename later to view inside CRM)
                </p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handlePdfSelect}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#CBD5E1] text-xs font-semibold text-[#334155] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Upload &amp; Save Invoice
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Respected Uploaded Invoice Viewer Modal */}
      <Dialog
        open={Boolean(previewInvoice)}
        onOpenChange={(open) => {
          if (!open) setPreviewInvoice(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          {previewInvoice && (
            <>
              <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-4 pr-12">
                <DialogTitle className="text-sm font-bold text-[#0F172A]">
                  {previewInvoice.invoicePdfName}
                </DialogTitle>
                <p className="mt-0.5 text-xs text-[#334155]">
                  {previewInvoice.invoiceNumber} · Date: {previewInvoice.invoiceDate} · {previewInvoice.particular} · ₹{previewInvoice.amountInvoiced.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="p-5 bg-[#E2E8F0]">
                {previewInvoice.invoicePdfUrl &&
                /\.(png|jpe?g|webp|gif)$/i.test(previewInvoice.invoicePdfName) ? (
                  <div className="flex max-h-[65vh] justify-center overflow-auto rounded-xl border border-[#CBD5E1] bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewInvoice.invoicePdfUrl}
                      alt={previewInvoice.invoicePdfName}
                      className="max-h-[58vh] w-auto object-contain"
                    />
                  </div>
                ) : previewInvoice.invoicePdfUrl ? (
                  <iframe
                    title={previewInvoice.invoicePdfName}
                    src={previewInvoice.invoicePdfUrl}
                    className="h-[62vh] w-full rounded-xl border border-[#CBD5E1] bg-white"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#CBD5E1] bg-white px-6 py-14 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#1D4ED8]">
                      <FileText className="size-7" />
                    </div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {previewInvoice.invoicePdfName}
                    </p>
                    <p className="max-w-md text-xs text-[#334155]">
                      Uploaded PDF for <strong>{previewInvoice.particular}</strong> (Amount: <strong>₹{previewInvoice.amountInvoiced.toLocaleString("en-IN")}</strong> on <strong>{previewInvoice.invoiceDate}</strong>).
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
