"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Percent,
  Plus,
  Receipt,
  Wallet,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort, formatDateTime } from "@/lib/utils/format";

export function MasterDashboardPortal() {
  const {
    partners,
    applications,
    commissions,
    incomes,
    expenses,
    invoices,
    auditLogs,
  } = useCrmStore();

  // Income breakdown (Central vs Local + Pending)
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
  const outstandingPayments =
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
  const totalRevenue = centralIncome + localIncome;

  // Expenses breakdown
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

  // Commission totals
  const commissionPayable = commissions
    .filter((c) => c.stage !== "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);
  const settlementsCompleted = commissions
    .filter((c) => c.stage === "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);

  const pendingInvoiceCount = invoices.filter(
    (i) => i.paymentStatus === "Pending Reconciliation"
  ).length;

  const kpiCards = [
    {
      label: "Total applications",
      value: String(applications.length),
      href: "/admin/applications",
      icon: GraduationCap,
      cardBg: "bg-gradient-to-br from-white to-[#F5F3FF] border-[#DDD6FE]",
      iconBg: "bg-[#6D28D9] text-white",
      valueColor: "text-[#4C1D95]",
    },
    {
      label: "Active partners",
      value: String(partners.length),
      href: "/admin/vendors",
      icon: Building2,
      cardBg: "bg-gradient-to-br from-white to-[#F5F3FF] border-[#DDD6FE]",
      iconBg: "bg-[#5B21B6] text-white",
      valueColor: "text-[#4C1D95]",
    },
    {
      label: "Total revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      href: "/admin/reports",
      icon: Wallet,
      cardBg: "bg-gradient-to-br from-white to-[#ECFDF5] border-[#A7F3D0]",
      iconBg: "bg-[#16A34A] text-white",
      valueColor: "text-[#14532D]",
    },
    {
      label: "Commission payable",
      value: `₹${commissionPayable.toLocaleString("en-IN")}`,
      href: "/admin/commissions",
      icon: Percent,
      cardBg: "bg-gradient-to-br from-white to-[#F5F3FF] border-[#C4B5FD]",
      iconBg: "bg-[#6D28D9] text-white",
      valueColor: "text-[#4C1D95]",
    },
    {
      label: "Settlements completed",
      value: `₹${settlementsCompleted.toLocaleString("en-IN")}`,
      href: "/admin/commissions",
      icon: CheckCircle2,
      cardBg: "bg-gradient-to-br from-white to-[#ECFDF5] border-[#86EFAC]",
      iconBg: "bg-[#15803D] text-white",
      valueColor: "text-[#14532D]",
    },
    {
      label: "Outstanding payments",
      value: `₹${outstandingPayments.toLocaleString("en-IN")}`,
      href: "/admin/payments",
      icon: Clock,
      cardBg: "bg-gradient-to-br from-white to-[#FFFBEB] border-[#FDE68A]",
      iconBg: "bg-[#D97706] text-white",
      valueColor: "text-[#92400E]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Header Banner */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#F5F3FF]/90 px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full border border-[#C4B5FD] bg-[#EDE9FE] px-3 py-0.5 text-xs font-semibold text-[#4C1D95]">
            Super Admin Console
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            Platform Overview
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Monitor partners, student applications, payments, commissions, and daily platform activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/activity"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <Activity className="size-4 text-[#6D28D9]" />
            Activity Centre
          </Link>
          <Link
            href="/admin/payments"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <CreditCard className="size-4 text-[#D97706]" />
            Invoices ({pendingInvoiceCount})
          </Link>
          <Link
            href="/admin/vendors"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#6D28D9] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#5B21B6]"
          >
            <Plus className="size-4" />
            Add Partner
          </Link>
        </div>
      </div>

      {/* Exact 6 Dashboard Figures */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className={`rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md space-y-3 ${c.cardBg}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#334155]">
                  {c.label}
                </span>
                <span
                  className={`inline-flex size-9 items-center justify-center rounded-xl ${c.iconBg}`}
                >
                  <Icon className="size-4" />
                </span>
              </div>
              <p
                className={`text-3xl font-bold tracking-tight tabular-nums ${c.valueColor}`}
              >
                {c.value}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Income vs Expenses Breakdown */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#86EFAC] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#BBF7D0] bg-[#ECFDF5] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <ArrowDownRight className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#14532D]">
                  Total Income
                </h2>
                <p className="text-xs text-[#166534]">
                  Central &amp; Local Fee Streams
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#14532D] tabular-nums">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="p-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">Central</p>
              <p className="mt-1.5 text-xl font-bold text-[#4C1D95] tabular-nums">
                ₹{centralIncome.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#475569]">University fees</p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">Local</p>
              <p className="mt-1.5 text-xl font-bold text-[#166534] tabular-nums">
                ₹{localIncome.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#475569]">Student &amp; partner</p>
            </div>

            <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-4">
              <p className="text-xs font-semibold text-[#92400E]">Pending</p>
              <p className="mt-1.5 text-xl font-bold text-[#92400E] tabular-nums">
                ₹{outstandingPayments.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#92400E]">Unpaid invoices</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#FCA5A5] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#FECACA] bg-[#FEF2F2] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#DC2626] text-white">
                <ArrowUpRight className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#7F1D1D]">
                  Total Expenses
                </h2>
                <p className="text-xs text-[#991B1B]">
                  Pending Outflows &amp; Payouts
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#7F1D1D] tabular-nums">
              ₹{totalExpenses.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="p-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-4">
              <p className="text-xs font-semibold text-[#92400E]">Pending</p>
              <p className="mt-1.5 text-xl font-bold text-[#92400E] tabular-nums">
                ₹{pendingExpenses.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#92400E]">Unpaid items</p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">
                Institution Payout
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0F172A] tabular-nums">
                ₹{institutionPayout.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#475569]">Universities</p>
            </div>

            <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
              <p className="text-xs font-semibold text-[#334155]">
                Sub Vendor Payout
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0F172A] tabular-nums">
                ₹{subVendorPayout.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#475569]">Partner payouts</p>
            </div>
          </div>
        </div>
      </section>

      {/* Queues & Live Activity Feed */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-5 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <FileText className="size-4 text-[#6D28D9]" />
              Recent Applications
            </h2>
            <Link
              href="/admin/applications"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {applications.slice(0, 4).map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 hover:bg-[#F5F3FF]/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#5B21B6]">
                      {app.appRef}
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] truncate">
                    {app.vendorName} → {app.universityName}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-medium text-[#4C1D95]">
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

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Receipt className="size-4 text-[#D97706]" />
              Invoices to Check
            </h2>
            <Link
              href="/admin/payments"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {invoices.slice(0, 4).map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 px-5 py-3.5 hover:bg-[#F5F3FF]/40"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] truncate">
                    {inv.particular}
                  </p>
                  <p className="text-xs text-[#475569]">
                    {inv.invoiceDate} · {inv.vendorName}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-bold text-[#0F172A]">
                    ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                  </p>
                  <span className="text-xs font-medium text-[#92400E]">
                    {inv.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-3 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Activity className="size-4 text-[#6D28D9]" />
              Recent Activity
            </h2>
            <Link
              href="/admin/activity"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {auditLogs.slice(0, 4).map((ev) => (
              <div key={ev.id} className="px-5 py-3 space-y-0.5">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {ev.action}
                </p>
                <p className="text-xs text-[#475569] truncate">{ev.summary}</p>
                <p className="text-[11px] text-[#64748B]">
                  {ev.actorName} · {formatDateTime(ev.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
