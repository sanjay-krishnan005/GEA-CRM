"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Plus,
} from "lucide-react";
import type { StudentInvoiceRecord } from "@/features/crm-store/crm-types";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { uploadCrmFile } from "@/lib/supabase/upload-file";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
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
  const { activePartner, applications, invoices, addStudentInvoice } =
    useVendorPortal();

  const [addOpen, setAddOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] =
    useState<StudentInvoiceRecord | null>(null);

  // Add Invoice modal fields: Date, Student, Particular, Amount, Invoice PDF, Optional Sub-Vendor (at bottom)
  const [invoiceDate, setInvoiceDate] = useState("2026-12-23");
  const [applicationId, setApplicationId] = useState("");
  const [particular, setParticular] = useState("");
  const [amount, setAmount] = useState("");
  const [invoicePdfName, setInvoicePdfName] = useState("");
  const [invoicePdfUrl, setInvoicePdfUrl] = useState<string | undefined>(
    undefined
  );
  const [invoicePdfStorageKey, setInvoicePdfStorageKey] = useState<string | undefined>(undefined);
  const [subVendorName, setSubVendorName] = useState("");
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { slice: pagedInvoices, safePage } = paginateItems(
    invoices,
    page,
    pageSize
  );

  const totalAmount = invoices.reduce((sum, i) => sum + i.amountInvoiced, 0);
  const reconciledCount = invoices.filter(
    (i) => i.paymentStatus === "Reconciled" || i.paymentStatus === "Paid"
  ).length;

  async function handlePdfSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setFormError(null);
    setIsUploadingPdf(true);
    try {
      const up = await uploadCrmFile(file, "invoices", applicationId || undefined);
      if (!up.ok) {
        setFormError(up.error || `Could not upload ${file.name}.`);
        return;
      }
      setInvoicePdfName(up.fileName);
      setInvoicePdfUrl(up.previewUrl);
      setInvoicePdfStorageKey(up.storageKey);
    } finally {
      setIsUploadingPdf(false);
    }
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
      invoicePdfStorageKey,
      applicationId: applicationId || undefined,
      subVendorName: subVendorName.trim() || undefined,
    });

    setNotice(
      `Invoice ${created.invoiceNumber} (${created.invoicePdfName}) uploaded and shared with Central Finance.`
    );
    setApplicationId("");
    setParticular("");
    setAmount("");
    setInvoicePdfName("");
    setInvoicePdfUrl(undefined);
    setInvoicePdfStorageKey(undefined);
    setSubVendorName("");
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
              Payments &amp; Invoices
            </h1>
            <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-xs font-medium text-[#374151]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Upload student fee invoices in PDF and track bank confirmation status.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setFormError(null);
            setAddOpen(true);
          }}
          className="h-9 rounded-lg bg-[#1A73E8] px-3.5 text-sm font-medium text-white hover:bg-[#1557B0] cursor-pointer shrink-0"
        >
          <Plus className="mr-1.5 size-4" />
          Add Invoice
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Grouped Summary Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Invoices Uploaded</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {invoices.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Total Invoiced</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Paid / Settled</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {reconciledCount} / {invoices.length}
            </p>
          </div>
        </div>
      </section>

      {/* Invoices Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Uploaded Invoices ({invoices.length})
          </h2>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setFormError(null);
              setAddOpen(true);
            }}
            className="h-9 rounded-lg bg-[#1A73E8] px-3.5 text-xs font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
          >
            <Plus className="mr-1 size-3.5" />
            Add Invoice
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Particular</th>
                <th className="px-5 py-3.5">Student / Sub-Vendor</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Invoice PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No invoices uploaded yet. Click Add Invoice to upload a PDF invoice.
                  </td>
                </tr>
              ) : (
                pagedInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-[#0F172A] whitespace-nowrap">
                      {inv.invoiceDate}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {inv.particular}
                      </p>
                      <p className="text-xs text-[#64748B]">{inv.invoiceNumber}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#475569]">
                      {inv.appRef ? (
                        <div>
                          <p className="font-mono font-semibold text-[#1967D2]">
                            {inv.appRef}
                          </p>
                          {inv.studentName && <p>{inv.studentName}</p>}
                        </div>
                      ) : (
                        <span>—</span>
                      )}
                      {inv.subVendorName && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#334155]">
                          Sub-Vendor: {inv.subVendorName}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block rounded-full px-3 py-0.5 text-xs font-medium",
                          STATUS_BADGE[inv.paymentStatus] ??
                            "bg-[#E2E8F0] text-[#1E293B]"
                        )}
                      >
                        {inv.paymentStatus === "Pending Reconciliation"
                          ? "Pending Check"
                          : inv.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewInvoice(inv)}
                        className="h-8 rounded-lg border-[#BFDBFE] bg-[#E8F0FE] px-3 text-xs font-semibold text-[#1967D2] hover:bg-[#DBEAFE] cursor-pointer"
                      >
                        <FileText className="mr-1.5 size-3.5" />
                        View PDF
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalItems={invoices.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Add Invoice Modal (with Sub-Vendor optional field at the bottom) */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Add Invoice
            </DialogTitle>
          </div>
          <form
            onSubmit={handleAddInvoice}
            className="max-h-[78vh] overflow-y-auto p-6 space-y-4"
          >
            {formError && (
              <div className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  Date *
                </label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  required
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#334155]">
                  Amount (₹) *
                </label>
                <Input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="25000"
                  required
                  className="h-10 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Student (Optional)
              </label>
              <select
                aria-label="Select student for invoice"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">General Partner Invoice (No Student)</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appRef} — {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Particular *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="e.g. Tuition Fee Invoice — Aarav Deshmukh"
                required
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Invoice PDF *
              </label>
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#93C5FD] bg-[#E8F0FE]/50 px-4 py-4 text-center cursor-pointer hover:bg-[#E8F0FE] transition-colors">
                <FileUp className="size-5 text-[#1A73E8]" />
                <p className="mt-1 text-xs font-semibold text-[#1967D2]">
                  {isUploadingPdf
                    ? "Uploading Invoice PDF..."
                    : invoicePdfName || "Click to upload Invoice PDF"}
                </p>
                <input
                  type="file"
                  disabled={isUploadingPdf}
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handlePdfSelect}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Sub-Vendor (Optional)
              </label>
              <Input
                value={subVendorName}
                onChange={(e) => setSubVendorName(e.target.value)}
                placeholder="e.g. Branch / Sub-agent name if applicable"
                className="h-10"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] text-sm font-medium text-[#334155] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUploadingPdf}
                className="h-9 rounded-lg bg-[#1A73E8] px-4 text-sm font-semibold text-white hover:bg-[#1557B0] disabled:opacity-60 cursor-pointer"
              >
                {isUploadingPdf ? "Uploading..." : "Upload & Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Uploaded Invoice Viewer Modal */}
      <Dialog
        open={Boolean(previewInvoice)}
        onOpenChange={(open) => {
          if (!open) setPreviewInvoice(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          {previewInvoice && (
            <>
              <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-4 pr-12">
                <DialogTitle className="text-sm font-bold text-[#0F172A]">
                  {previewInvoice.invoicePdfName}
                </DialogTitle>
                <p className="mt-0.5 text-xs text-[#334155]">
                  {previewInvoice.invoiceNumber} · Date:{" "}
                  {previewInvoice.invoiceDate} · {previewInvoice.particular} · ₹
                  {previewInvoice.amountInvoiced.toLocaleString("en-IN")}
                  {previewInvoice.subVendorName
                    ? ` · Sub-Vendor: ${previewInvoice.subVendorName}`
                    : ""}
                </p>
              </div>
              <div className="p-5 bg-[#F1F5F9]">
                {previewInvoice.invoicePdfUrl &&
                /\.(png|jpe?g|webp|gif)$/i.test(previewInvoice.invoicePdfName) ? (
                  <div className="flex max-h-[65vh] justify-center overflow-auto rounded-xl border border-[#E5E7EB] bg-white p-3">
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
                    className="h-[62vh] w-full rounded-xl border border-[#E5E7EB] bg-white"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E7EB] bg-white px-6 py-14 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
                      <FileText className="size-7" />
                    </div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {previewInvoice.invoicePdfName}
                    </p>
                    <p className="max-w-md text-xs text-[#334155]">
                      Uploaded PDF for{" "}
                      <strong>{previewInvoice.particular}</strong> (Amount:{" "}
                      <strong>
                        ₹{previewInvoice.amountInvoiced.toLocaleString("en-IN")}
                      </strong>{" "}
                      on <strong>{previewInvoice.invoiceDate}</strong>).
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
