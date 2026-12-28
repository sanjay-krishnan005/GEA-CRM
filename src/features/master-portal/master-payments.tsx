"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  FileUp,
  Plus,
  Trash2,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { uploadCrmFile } from "@/lib/supabase/upload-file";
import type { StudentInvoiceRecord } from "@/features/crm-store/crm-types";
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
  "Partially Paid": "bg-[#EDE9FE] text-[#5B21B6] border border-[#DDD6FE]",
  Reconciled: "bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]",
  Paid: "bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]",
};

export function MasterPaymentsPortal() {
  const {
    invoices,
    partners,
    applications,
    addStudentInvoice,
    reconcileInvoice,
    deleteInvoice,
  } = useCrmStore();

  const [partnerFilter, setPartnerFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [previewInvoice, setPreviewInvoice] =
    useState<StudentInvoiceRecord | null>(null);
  const [reconcileTarget, setReconcileTarget] =
    useState<StudentInvoiceRecord | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<StudentInvoiceRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Reconciliation modal state
  const [reconStatus, setReconStatus] =
    useState<StudentInvoiceRecord["paymentStatus"]>("Paid");
  const [reconReceived, setReconReceived] = useState("");
  const [reconNote, setReconNote] = useState("");

  // Simplified Add Invoice modal state
  const [selectedPartnerId, setSelectedPartnerId] = useState(
    partners[0]?.id ?? ""
  );
  const [selectedAppId, setSelectedAppId] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-20");
  const [particular, setParticular] = useState("");
  const [amount, setAmount] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | undefined>(undefined);
  const [pdfStorageKey, setPdfStorageKey] = useState<string | undefined>(undefined);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [pdfUploadError, setPdfUploadError] = useState<string | null>(null);
  const [subVendorName, setSubVendorName] = useState("");

  const partnerApps = useMemo(
    () =>
      applications.filter(
        (a) => !selectedPartnerId || a.partnerId === selectedPartnerId
      ),
    [applications, selectedPartnerId]
  );

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (partnerFilter !== "ALL" && inv.partnerId !== partnerFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && inv.paymentStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [invoices, partnerFilter, statusFilter]);

  const { slice: pagedInvoices, safePage } = paginateItems(
    filteredInvoices,
    page,
    pageSize
  );

  function openReconcile(inv: StudentInvoiceRecord) {
    setReconcileTarget(inv);
    setReconStatus("Paid");
    setReconReceived(String(inv.amountInvoiced));
    setReconNote(inv.reconciliationNote ?? "");
  }

  function handleSaveReconcile(e: React.FormEvent) {
    e.preventDefault();
    if (!reconcileTarget) return;
    reconcileInvoice(reconcileTarget.id, {
      paymentStatus: reconStatus,
      amountReceivedFromStudent: Number(reconReceived) || 0,
      reconciliationNote: reconNote.trim() || undefined,
    });
    setNotice(
      `Updated ${reconcileTarget.invoiceNumber} to "${reconStatus}" (synced to ${reconcileTarget.vendorName}).`
    );
    setReconcileTarget(null);
  }

  function handleAddMasterInvoice(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!particular.trim() || !amt || amt <= 0) return;

    const created = addStudentInvoice({
      invoiceDate,
      particular: particular.trim(),
      amountInvoiced: amt,
      invoicePdfName: pdfName || `${particular.trim().replace(/\s+/g, "_")}.pdf`,
      invoicePdfUrl: pdfUrl,
      invoicePdfStorageKey: pdfStorageKey,
      partnerId: selectedPartnerId || undefined,
      applicationId: selectedAppId || undefined,
      amountReceivedFromStudent: 0,
      createdByRole: "master",
      subVendorName: subVendorName.trim() || undefined,
    });

    setNotice(
      `Created invoice ${created.invoiceNumber} for ${created.vendorName}${
        created.studentName ? ` (${created.studentName})` : ""
      }.`
    );
    setParticular("");
    setAmount("");
    setSelectedAppId("");
    setPdfName("");
    setPdfUrl(undefined);
    setPdfStorageKey(undefined);
    setSubVendorName("");
    setAddOpen(false);
  }

  const totalInvoiced = invoices.reduce((s, i) => s + i.amountInvoiced, 0);
  const totalReceived = invoices.reduce(
    (s, i) => s + i.amountReceivedFromStudent,
    0
  );
  const pendingCount = invoices.filter(
    (i) => i.paymentStatus === "Pending Reconciliation"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Invoices &amp; Payments
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Create invoices linked to Partners and Students, inspect PDFs, and mark payments Paid.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 rounded-lg bg-[#6D28D9] px-3.5 text-sm font-medium text-white hover:bg-[#5B21B6] cursor-pointer shrink-0"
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
            <p className="text-xs font-medium text-[#6B7280]">Total Invoiced</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalInvoiced.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Verified Received</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalReceived.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Pending Bank Check</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {pendingCount}
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter invoices by partner"
          value={partnerFilter}
          onChange={(e) => setPartnerFilter(e.target.value)}
          className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
        >
          <option value="ALL">All Partners</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.partnerCode})
            </option>
          ))}
        </select>

        <select
          aria-label="Filter invoices by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
        >
          <option value="ALL">All Statuses</option>
          <option value="Pending Reconciliation">Pending Bank Check</option>
          <option value="Partially Paid">Partially Paid</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      {/* Clean Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <CreditCard className="size-4 text-[#6D28D9]" />
            Invoices ({filteredInvoices.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Date &amp; Invoice #</th>
                <th className="px-4 py-3.5">Partner &amp; Student</th>
                <th className="px-4 py-3.5">Particular (Purpose)</th>
                <th className="px-4 py-3.5">Invoiced / Received</th>
                <th className="px-4 py-3.5">PDF</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No invoices match this filter.
                  </td>
                </tr>
              ) : (
                pagedInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-[#5B21B6]">
                        {inv.invoiceNumber}
                      </p>
                      <p className="text-xs text-[#475569]">{inv.invoiceDate}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {inv.vendorName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {inv.studentName
                          ? `${inv.studentName} (${inv.appRef ?? ""})`
                          : inv.partnerCode}
                      </p>
                      {inv.subVendorName && (
                        <p className="text-xs font-medium text-[#5B21B6]">
                          Sub-Vendor: {inv.subVendorName}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0F172A]">
                        {inv.particular}
                      </p>
                      {inv.reconciliationNote && (
                        <p className="text-xs text-[#64748B]">
                          Note: {inv.reconciliationNote}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono font-bold text-[#0F172A]">
                        ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                      </p>
                      <p className="font-mono text-xs text-[#166534]">
                        Recv: ₹
                        {inv.amountReceivedFromStudent.toLocaleString("en-IN")}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewInvoice(inv)}
                        className="h-8 rounded-lg border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#5B21B6] hover:bg-[#F5F3FF] cursor-pointer"
                      >
                        <FileText className="mr-1 size-3.5" />
                        View PDF
                      </Button>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                          STATUS_BADGE[inv.paymentStatus] ??
                            "bg-[#E2E8F0] text-[#1E293B]"
                        )}
                      >
                        {inv.paymentStatus === "Pending Reconciliation"
                          ? "Pending"
                          : inv.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                      {inv.paymentStatus !== "Paid" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            reconcileInvoice(inv.id, {
                              paymentStatus: "Paid",
                              amountReceivedFromStudent: inv.amountInvoiced,
                              reconciliationNote: "Marked Paid by Super Admin",
                            });
                            setNotice(
                              `Invoice ${inv.invoiceNumber} marked Paid (synced to ${inv.vendorName}).`
                            );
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
                        onClick={() => openReconcile(inv)}
                        className="h-8 rounded-lg border-[#E5E7EB] px-2.5 text-xs font-medium cursor-pointer"
                      >
                        Update
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Delete ${inv.invoiceNumber}`}
                        onClick={() => setDeleteTarget(inv)}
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
          totalItems={filteredInvoices.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Simple Add Invoice Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Add Student Invoice
            </DialogTitle>
          </div>

          <form onSubmit={handleAddMasterInvoice} className="p-6 space-y-4 text-sm">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                1. Partner *
              </label>
              <select
                value={selectedPartnerId}
                onChange={(e) => {
                  setSelectedPartnerId(e.target.value);
                  setSelectedAppId("");
                }}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
                required
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.partnerCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                2. Student Application (Optional)
              </label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">General Partner Invoice</option>
                {partnerApps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appRef} — {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Date *
                </label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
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
                  placeholder="25000"
                  required
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Particular (Fee Description) *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="e.g. Application Processing Fee / Tuition Deposit"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Upload Invoice PDF (Optional)
              </label>
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C4B5FD] bg-[#F5F3FF]/60 px-4 py-3.5 text-center cursor-pointer hover:bg-[#EDE9FE]/50">
                <FileUp className="size-5 text-[#6D28D9]" />
                <span className="mt-1 text-xs font-semibold text-[#4C1D95]">
                  {isUploadingPdf
                    ? "Uploading Invoice PDF..."
                    : pdfName || "Choose Invoice PDF"}
                </span>
                <input
                  type="file"
                  disabled={isUploadingPdf}
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (!f) return;
                    setPdfUploadError(null);
                    setIsUploadingPdf(true);
                    try {
                      const up = await uploadCrmFile(
                        f,
                        "invoices",
                        selectedAppId || undefined
                      );
                      if (!up.ok) {
                        setPdfUploadError(up.error || `Failed to upload ${f.name}.`);
                        return;
                      }
                      setPdfName(up.fileName);
                      setPdfUrl(up.previewUrl);
                      setPdfStorageKey(up.storageKey);
                    } finally {
                      setIsUploadingPdf(false);
                    }
                  }}
                  className="sr-only"
                />
              </label>
              {pdfUploadError && (
                <p className="text-xs font-medium text-[#DC2626]">
                  {pdfUploadError}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Sub-Vendor (Optional)
              </label>
              <Input
                value={subVendorName}
                onChange={(e) => setSubVendorName(e.target.value)}
                placeholder="Enter sub-vendor name if applicable"
              />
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
                disabled={isUploadingPdf}
                className="h-9 rounded-lg bg-[#6D28D9] px-5 font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-60 cursor-pointer"
              >
                {isUploadingPdf ? "Uploading..." : "Save Invoice"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Update Payment Status Dialog */}
      <Dialog
        open={Boolean(reconcileTarget)}
        onOpenChange={(open) => {
          if (!open) setReconcileTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Update Payment — {reconcileTarget?.invoiceNumber}
            </DialogTitle>
            <p className="mt-0.5 text-xs text-[#475569]">
              {reconcileTarget?.vendorName}
              {reconcileTarget?.studentName
                ? ` · ${reconcileTarget.studentName}`
                : ""}
            </p>
          </div>
          <form onSubmit={handleSaveReconcile} className="p-6 space-y-4 text-sm">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Payment Status
              </label>
              <select
                value={reconStatus}
                onChange={(e) =>
                  setReconStatus(
                    e.target.value as StudentInvoiceRecord["paymentStatus"]
                  )
                }
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                <option value="Pending Reconciliation">Pending</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Amount Received (₹)
              </label>
              <Input
                type="number"
                value={reconReceived}
                onChange={(e) => setReconReceived(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Bank Reference / Note
              </label>
              <Input
                value={reconNote}
                onChange={(e) => setReconNote(e.target.value)}
                placeholder="UTR / transaction reference"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReconcileTarget(null)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-5 font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Payment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* PDF Viewer Dialog */}
      <Dialog
        open={Boolean(previewInvoice)}
        onOpenChange={(open) => {
          if (!open) setPreviewInvoice(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          {previewInvoice && (
            <>
              <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4 pr-12">
                <DialogTitle className="text-sm font-bold text-[#0F172A]">
                  {previewInvoice.invoicePdfName}
                </DialogTitle>
                <p className="mt-0.5 text-xs text-[#475569]">
                  {previewInvoice.invoiceNumber} · {previewInvoice.vendorName}
                  {previewInvoice.subVendorName ? ` (Sub-Vendor: ${previewInvoice.subVendorName})` : ""} ·
                  ₹{previewInvoice.amountInvoiced.toLocaleString("en-IN")}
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
                    className="h-[460px] w-full rounded-xl border border-[#E5E7EB] bg-white"
                  />
                ) : (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 space-y-3 text-sm">
                    <div className="flex justify-between border-b border-[#E5E7EB] pb-3">
                      <div>
                        <p className="text-xs font-bold uppercase text-[#6D28D9]">
                          Tax / Student Fee Invoice
                        </p>
                        <p className="text-lg font-bold text-[#0F172A]">
                          {previewInvoice.invoiceNumber}
                        </p>
                      </div>
                      <div className="text-right text-xs text-[#475569]">
                        <p>Date: {previewInvoice.invoiceDate}</p>
                        <p>Status: {previewInvoice.paymentStatus}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#475569]">
                      Partner:{" "}
                      <span className="font-semibold text-[#0F172A]">
                        {previewInvoice.vendorName} ({previewInvoice.partnerCode})
                      </span>
                    </p>
                    {previewInvoice.studentName && (
                      <p className="text-xs text-[#475569]">
                        Student:{" "}
                        <span className="font-semibold text-[#0F172A]">
                          {previewInvoice.studentName} ({previewInvoice.appRef})
                        </span>
                      </p>
                    )}
                    <div className="rounded-lg bg-[#F8FAFC] p-4 flex justify-between items-center">
                      <span className="font-medium text-[#0F172A]">
                        {previewInvoice.particular}
                      </span>
                      <span className="font-mono text-base font-bold text-[#0F172A]">
                        ₹{previewInvoice.amountInvoiced.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Invoice Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-6">
          <DialogTitle className="text-base font-bold text-[#0F172A]">
            Delete Invoice?
          </DialogTitle>
          <p className="mt-2 text-sm text-[#475569]">
            Are you sure you want to delete invoice{" "}
            <span className="font-mono font-semibold text-[#0F172A]">
              {deleteTarget?.invoiceNumber}
            </span>{" "}
            ({deleteTarget?.particular})?
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="h-9 rounded-lg border-[#E5E7EB] text-sm cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (!deleteTarget) return;
                deleteInvoice(deleteTarget.id);
                setNotice(`Deleted invoice ${deleteTarget.invoiceNumber}.`);
                setDeleteTarget(null);
              }}
              className="h-9 rounded-lg bg-[#DC2626] px-4 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              Delete Invoice
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
