"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Plus,
  Receipt,
  Users,
  XCircle,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort } from "@/lib/utils/format";

export function MasterDashboardPortal() {
  const { partners, applications, incomes, expenses, invoices } = useCrmStore();

  // Application counts per Image 2
  const inProcessCount = applications.filter(
    (a) =>
      a.status === "Pending Verification" ||
      a.status === "Resubmit Requested" ||
      a.status === "Verified by GEA-SK"
  ).length;
  const completedCount = applications.filter(
    (a) => a.status === "Approved Offers"
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === "Rejected"
  ).length;

  // Total Income: Central vs Local + Pending (Pnd)
  const centralIncome = incomes
    .filter((i) => i.stream === "Central")
    .reduce((s, i) => s + i.amount, 0);
  const localIncomeSeed = incomes
    .filter((i) => i.stream === "Local")
    .reduce((s, i) => s + i.amount, 0);
  const invoiceReconciledTotal = invoices
    .filter((i) => i.paymentStatus === "Reconciled" || i.paymentStatus === "Paid")
    .reduce((s, i) => s + i.amountInvoiced, 0);
  const localIncome = localIncomeSeed + invoiceReconciledTotal;
  const pendingIncome =
    incomes
      .filter((i) => i.status === "Pending")
      .reduce((s, i) => s + i.amount, 0) +
    invoices
      .filter(
        (i) =>
          i.paymentStatus === "Pending Reconciliation" ||
          i.paymentStatus === "Partially Paid"
      )
      .reduce((s, i) => s + i.amountInvoiced, 0);
  const totalIncome = centralIncome + localIncome;

  // Total Expenses: Pending (Pnd) + Partner Payout (Institution | Sub Vendor)
  const pendingExpenses = expenses
    .filter((e) => e.status === "Pending")
    .reduce((s, e) => s + e.amount, 0);
  const institutionPayout = expenses
    .filter((e) => e.category === "Institution Payout")
    .reduce((s, e) => s + e.amount, 0);
  const subVendorPayout = expenses
    .filter((e) => e.category === "Sub Vendor Payout")
    .reduce((s, e) => s + e.amount, 0);
  const operatingExpenses = expenses
    .filter((e) => e.category === "Operating Expense")
    .reduce((s, e) => s + e.amount, 0);
  const totalExpenses = institutionPayout + subVendorPayout + operatingExpenses;

  const pendingInvoiceCount = invoices.filter(
    (i) => i.paymentStatus === "Pending Reconciliation"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#EFF6FF]/80 px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full border border-[#93C5FD] bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
            Super Admin Console
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            Master Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Live overview of Partners, Students, Applications, Central/Local Income &amp; Payout Expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/payments"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <CreditCard className="size-3.5 text-[#D97706]" />
            Reconcile Invoices ({pendingInvoiceCount})
          </Link>
          <Link
            href="/admin/vendors"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#1D4ED8]"
          >
            <Plus className="size-3.5" />
            Add Partner
          </Link>
        </div>
      </div>

      {/* Top Row (Image 2): Total Partner | Total Student | Total Application (In process / Completed / Rejected) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#93C5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-3 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#334155]">
              Total Partner
            </span>
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <Building2 className="size-4" />
            </span>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#1E3A8A] tabular-nums">
              {partners.length}
            </p>
            <Link
              href="/admin/vendors"
              className="mt-1 inline-block text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage Partners →
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-3 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#334155]">
              Total Student
            </span>
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#6D28D9] text-white">
              <Users className="size-4" />
            </span>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#4C1D95] tabular-nums">
              {applications.length}
            </p>
            <Link
              href="/admin/master-data"
              className="mt-1 inline-block text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              View Master Data →
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-[#334155]">
                Total Application
              </span>
              <p className="text-3xl font-bold text-[#0F172A] tabular-nums">
                {applications.length}
              </p>
            </div>
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#0F172A] text-white">
              <GraduationCap className="size-5" />
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
                <Clock className="size-3.5" />
                In process
              </div>
              <p className="mt-1 text-xl font-bold text-[#92400E] tabular-nums">
                {inProcessCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#86EFAC] bg-[#ECFDF5] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                <CheckCircle2 className="size-3.5" />
                Completed
              </div>
              <p className="mt-1 text-xl font-bold text-[#166534] tabular-nums">
                {completedCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#991B1B]">
                <XCircle className="size-3.5" />
                Rejected
              </div>
              <p className="mt-1 text-xl font-bold text-[#991B1B] tabular-nums">
                {rejectedCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Financial Split (Image 2): Total Income vs Total Expenses */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left: Total Income -> Central | Local | Pnd */}
        <div className="rounded-2xl border border-[#86EFAC] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#BBF7D0] bg-[#ECFDF5] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <ArrowDownRight className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#14532D]">
                  Total Income
                </h2>
                <p className="text-xs text-[#166534]">
                  Central &amp; Local Fee Streams
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#14532D] tabular-nums">
              ₹{totalIncome.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="p-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">Central</p>
              <p className="mt-1.5 text-xl font-bold text-[#1E3A8A] tabular-nums">
                ₹{centralIncome.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#475569]">
                Direct university &amp; central tranches
              </p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">Local</p>
              <p className="mt-1.5 text-xl font-bold text-[#166534] tabular-nums">
                ₹{localIncome.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#475569]">
                Local student &amp; partner fees
              </p>
            </div>

            <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-4">
              <p className="text-xs font-semibold text-[#92400E]">
                Pending (Pnd)
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#92400E] tabular-nums">
                ₹{pendingIncome.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#92400E]">
                Awaiting reconciliation
              </p>
            </div>
          </div>
        </div>

        {/* Right: Total Expenses -> Pnd | Partner Payout (Institution | Sub Vendor) */}
        <div className="rounded-2xl border border-[#FCA5A5] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#DC2626] text-white">
                <ArrowUpRight className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#7F1D1D]">
                  Total Expenses
                </h2>
                <p className="text-xs text-[#991B1B]">
                  Pending Outflows &amp; Partner Payouts
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#7F1D1D] tabular-nums">
              ₹{totalExpenses.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="p-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-4">
              <p className="text-xs font-semibold text-[#92400E]">
                Pending (Pnd)
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#92400E] tabular-nums">
                ₹{pendingExpenses.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#92400E]">
                Unsettled expense entries
              </p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">
                Partner Payout · Institution
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0F172A] tabular-nums">
                ₹{institutionPayout.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#475569]">
                Institutional disbursements
              </p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">
                Partner Payout · Sub Vendor
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0F172A] tabular-nums">
                ₹{subVendorPayout.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-[#475569]">
                Sub-vendor payout category
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Operational Snapshot: Pending Invoices + Recent Student Applications */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <FileText className="size-4 text-[#2563EB]" />
              Recent Student Applications
            </h2>
            <Link
              href="/admin/master-data"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Open Master Data
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 hover:bg-[#EFF6FF]/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {app.appRef}
                    </span>
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] truncate">
                    {app.vendorName} ({app.partnerCode}) → {app.universityName}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-medium text-[#1E3A8A]">
                    {app.workflowStage}
                  </span>
                  <span className="text-xs text-[#475569]">
                    {formatDateShort(app.updatedAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-5 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Receipt className="size-4 text-[#D97706]" />
              Vendor Invoices for Reconciliation
            </h2>
            <Link
              href="/admin/payments"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {invoices.slice(0, 5).map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 px-5 py-3.5 hover:bg-[#EFF6FF]/40"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A] truncate">
                    {inv.particular}
                  </p>
                  <p className="text-xs text-[#475569]">
                    {inv.invoiceDate} · {inv.vendorName} ({inv.partnerCode})
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-bold text-[#0F172A]">
                    ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                  </p>
                  <span className="text-[11px] font-medium text-[#92400E]">
                    {inv.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
