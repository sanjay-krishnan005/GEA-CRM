"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  FileUp,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { StudentInvoiceRecord } from "@/features/crm-store/crm-types";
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
  const { invoices, addStudentInvoice, reconcileInvoice } = useCrmStore();
  const [previewInvoice, setPreviewInvoice] =
    useState<StudentInvoiceRecord | null>(null);
  const [reconcileTarget, setReconcileTarget] =
    useState<StudentInvoiceRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Reconciliation modal state
  const [reconStatus, setReconStatus] =
    useState<StudentInvoiceRecord["paymentStatus"]>("Reconciled");
  const [reconReceived, setReconReceived] = useState("");
  const [reconNote, setReconNote] = useState("");

  // Master Add Invoice modal state
  const [invoiceDate, setInvoiceDate] = useState("2026-12-20");
  const [particular, setParticular] = useState("");
  const [amount, setAmount] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | undefined>(undefined);

  function openReconcile(inv: StudentInvoiceRecord) {
    setReconcileTarget(inv);
    setReconStatus("Reconciled");
    setReconReceived(String(inv.amountReceivedFromStudent));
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
      `Invoice ${reconcileTarget.invoiceNumber} updated to "${reconStatus}" (visible in Vendor Console).`
    );
    setReconcileTarget(null);
  }

  function handleAddMasterInvoice(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!particular.trim() || !amt || amt <= 0 || !pdfName) return;
    const created = addStudentInvoice({
      invoiceDate,
      particular: particular.trim(),
      amountInvoiced: amt,
      invoicePdfName: pdfName,
      invoicePdfUrl: pdfUrl,
      createdByRole: "master",
    });
    setNotice(`Added invoice ${created.invoiceNumber} (${created.invoicePdfName}).`);
    setParticular("");
    setAmount("");
    setPdfName("");
    setPdfUrl(undefined);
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
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Invoice and Payment Reconciliation
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            All student invoices added in the Vendor Console appear here for PDF inspection, amount reconciliation, and tracking payments received from students.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer shrink-0"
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

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#C4B5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Total Invoiced (Vendor + Master)
          </p>
          <p className="mt-1 text-2xl font-bold text-[#4C1D95] tabular-nums">
            ₹{totalInvoiced.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#86EFAC] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Payment Received from Students
          </p>
          <p className="mt-1 text-2xl font-bold text-[#166534] tabular-nums">
            ₹{totalReceived.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FCD34D] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#92400E]">
            Pending Reconciliation
          </p>
          <p className="mt-1 text-2xl font-bold text-[#92400E] tabular-nums">
            {pendingCount}
          </p>
        </div>
      </section>

      {/* Master Reconciliation Table */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <CreditCard className="size-4 text-[#6D28D9]" />
            Vendor &amp; Student Invoices ({invoices.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Vendor / Partner</th>
                <th className="px-4 py-3.5">Particular</th>
                <th className="px-4 py-3.5">Invoiced / Received</th>
                <th className="px-4 py-3.5">Invoice PDF</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Reconcile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#F5F3FF]/40">
                  <td className="px-4 py-3.5 font-medium text-[#0F172A] whitespace-nowrap">
                    {inv.invoiceDate}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {inv.vendorName}
                    </p>
                    <p className="font-mono text-xs text-[#5B21B6]">
                      {inv.partnerCode}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {inv.particular}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {inv.invoiceNumber}
                      {inv.reconciliationNote
                        ? ` · Note: ${inv.reconciliationNote}`
                        : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-mono font-bold text-[#0F172A]">
                      ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                    </p>
                    <p className="font-mono text-xs text-[#166534]">
                      Recv: ₹{inv.amountReceivedFromStudent.toLocaleString("en-IN")}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewInvoice(inv)}
                      className="h-8 rounded-lg border-[#C4B5FD] bg-[#F5F3FF] px-3 text-xs font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] cursor-pointer"
                    >
                      <FileText className="mr-1.5 size-3.5" />
                      {inv.invoicePdfName}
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
                      {inv.paymentStatus}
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
                      onClick={() => openReconcile(inv)}
                      className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                    >
                      <ShieldCheck className="mr-1 size-3.5" />
                      Reconcile
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reconcile Modal */}
      <Dialog
        open={Boolean(reconcileTarget)}
        onOpenChange={(open) => {
          if (!open) setReconcileTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          {reconcileTarget && (
            <>
              <div className="border-b border-[#DDD6FE] bg-[#EDE9FE]/60 px-5 py-4">
                <DialogTitle className="text-sm font-bold text-[#4C1D95]">
                  Reconcile {reconcileTarget.invoiceNumber}
                </DialogTitle>
              </div>
              <form
                onSubmit={handleSaveReconcile}
                className="p-5 space-y-4 text-xs"
              >
                <p className="text-[#334155]">
                  <strong>Particular:</strong> {reconcileTarget.particular} (₹
                  {reconcileTarget.amountInvoiced.toLocaleString("en-IN")})
                </p>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Amount Received from Student (₹)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={reconReceived}
                    onChange={(e) => setReconReceived(e.target.value)}
                    className="font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Reconciliation Status
                  </label>
                  <select
                    aria-label="Reconciliation status"
                    value={reconStatus}
                    onChange={(e) =>
                      setReconStatus(
                        e.target.value as StudentInvoiceRecord["paymentStatus"]
                      )
                    }
                    className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
                  >
                    <option value="Pending Reconciliation">
                      Pending Reconciliation
                    </option>
                    <option value="Partially Paid">Partially Paid</option>
                    <option value="Reconciled">Reconciled</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-[#1E293B]">
                    Reconciliation Note / Bank Ref
                  </label>
                  <Input
                    value={reconNote}
                    onChange={(e) => setReconNote(e.target.value)}
                    placeholder="e.g. Verified against HDFC statement"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setReconcileTarget(null)}
                    className="h-9 rounded-lg border-[#CBD5E1] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                  >
                    Save Reconciliation
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Master Add Invoice Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#DDD6FE] bg-[#EDE9FE]/60 px-5 py-4">
            <DialogTitle className="text-sm font-bold text-[#4C1D95]">
              Add Invoice
            </DialogTitle>
          </div>
          <form
            onSubmit={handleAddMasterInvoice}
            className="p-5 space-y-4 text-xs"
          >
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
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
              <label className="block font-semibold text-[#1E293B]">
                Particular *
              </label>
              <Input
                value={particular}
                onChange={(e) => setParticular(e.target.value)}
                placeholder="Fee / Invoice description"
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
                required
                className="font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Upload Invoice (PDF) *
              </label>
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C4B5FD] bg-[#F5F3FF]/60 px-4 py-4 text-center cursor-pointer hover:bg-[#EDE9FE]/50">
                <FileUp className="size-5 text-[#6D28D9]" />
                <span className="mt-1 font-semibold text-[#4C1D95]">
                  {pdfName || "Choose Invoice PDF"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setPdfName(f.name);
                      setPdfUrl(URL.createObjectURL(f));
                    }
                  }}
                  className="sr-only"
                />
              </label>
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
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Save Invoice
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* PDF Viewer Modal */}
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
                  {previewInvoice.invoiceNumber} · {previewInvoice.vendorName} · Date:{" "}
                  {previewInvoice.invoiceDate} · ₹
                  {previewInvoice.amountInvoiced.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="p-5 bg-[#E2E8F0]">
                {previewInvoice.invoicePdfUrl ? (
                  <iframe
                    title={previewInvoice.invoicePdfName}
                    src={previewInvoice.invoicePdfUrl}
                    className="h-[62vh] w-full rounded-xl border border-[#CBD5E1] bg-white"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#CBD5E1] bg-white px-6 py-14 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#5B21B6]">
                      <FileText className="size-7" />
                    </div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {previewInvoice.invoicePdfName}
                    </p>
                    <p className="max-w-md text-xs text-[#334155]">
                      Uploaded by {previewInvoice.vendorName} for{" "}
                      <strong>{previewInvoice.particular}</strong> (₹
                      {previewInvoice.amountInvoiced.toLocaleString("en-IN")}).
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
