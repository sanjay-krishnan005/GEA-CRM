"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Plus } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort } from "@/lib/utils/format";

export function MasterDashboardPortal() {
  const {
    partners,
    applications,
    commissions,
    incomes,
    expenses,
    invoices,
  } = useCrmStore();

  const submittedApps = applications.filter((a) => a.status !== "Draft");

  const centralIncome = incomes
    .filter((i) => i.stream === "Central")
    .reduce((s, i) => s + i.amount, 0);
  const localIncomeSeed = incomes
    .filter((i) => i.stream === "Local")
    .reduce((s, i) => s + i.amount, 0);
  const invoicePaidTotal = invoices
    .filter((i) => i.paymentStatus === "Reconciled" || i.paymentStatus === "Paid")
    .reduce((s, i) => s + i.amountInvoiced, 0);
  const localIncome = localIncomeSeed + invoicePaidTotal;
  const totalRevenue = centralIncome + localIncome;

  const operatingExpensesList = expenses.filter(
    (e) => e.category === "Operating Expense"
  );
  const totalOperatingExpenses = operatingExpensesList.reduce(
    (s, e) => s + e.amount,
    0
  );
  const pendingOperatingExpenses = operatingExpensesList
    .filter((e) => e.status === "Pending")
    .reduce((s, e) => s + e.amount, 0);

  const institutionPayoutList = expenses.filter(
    (e) => e.category === "Institution Payout"
  );
  const institutionPayout = institutionPayoutList.reduce(
    (s, e) => s + e.amount,
    0
  );

  const subVendorPayoutList = expenses.filter(
    (e) => e.category === "Sub Vendor Payout"
  );
  const subVendorPayout = subVendorPayoutList.reduce((s, e) => s + e.amount, 0);

  const commissionPayable = commissions
    .filter((c) => c.stage !== "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);
  const settlementsCompleted = commissions
    .filter((c) => c.stage === "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);

  const pendingInvoiceCount = invoices.filter(
    (i) => i.paymentStatus === "Pending Reconciliation"
  ).length;

  const kpiStrip = [
    {
      label: "Applications",
      value: String(submittedApps.length),
      hint: "Across all partners",
      href: "/admin/applications",
    },
    {
      label: "Active Partners",
      value: String(partners.length),
      hint: "Onboarded agencies",
      href: "/admin/vendors",
    },
    {
      label: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      hint: "Central + Partner",
      href: "/admin/reports",
    },
    {
      label: "Commission Payable",
      value: `₹${commissionPayable.toLocaleString("en-IN")}`,
      hint: "Open balance",
      href: "/admin/commissions",
    },
    {
      label: "Settled Commissions",
      value: `₹${settlementsCompleted.toLocaleString("en-IN")}`,
      hint: "Completed payouts",
      href: "/admin/commissions",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Direct Workspace Title Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Platform Overview
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Partners, applications, fee invoices, commissions, and payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/payments"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            <CreditCard className="size-4 text-[#6B7280]" />
            Invoices ({pendingInvoiceCount} Pending)
          </Link>
          <Link
            href="/admin/vendors"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3.5 text-sm font-medium text-white hover:bg-[#5B21B6]"
          >
            <Plus className="size-4" />
            Add Partner
          </Link>
        </div>
      </div>

      {/* Grouped Core Metrics Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-5 lg:divide-y-0 lg:divide-x">
          {kpiStrip.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="block px-5 py-4 transition-colors hover:bg-[#F9FAFB]"
            >
              <p className="text-xs font-medium text-[#6B7280]">{c.label}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">{c.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Grouped Financial Breakdown Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          <Link
            href="/admin/payments"
            className="block p-5 transition-colors hover:bg-[#F9FAFB]"
          >
            <p className="text-xs font-medium text-[#6B7280]">Total Income</p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 space-y-1.5 border-t border-[#F3F4F6] pt-2.5 text-xs text-[#6B7280]">
              <div className="flex justify-between">
                <span>University / Central</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  ₹{centralIncome.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Student &amp; Partner</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  ₹{localIncome.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/expenses"
            className="block p-5 transition-colors hover:bg-[#F9FAFB]"
          >
            <p className="text-xs font-medium text-[#6B7280]">
              Operating Expenses
            </p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalOperatingExpenses.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 space-y-1.5 border-t border-[#F3F4F6] pt-2.5 text-xs text-[#6B7280]">
              <div className="flex justify-between">
                <span>Office, Travel &amp; Events</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {operatingExpensesList.length} item
                  {operatingExpensesList.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Unpaid Operating</span>
                <span className="font-medium text-[#9A6819] tabular-nums">
                  ₹{pendingOperatingExpenses.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/expenses"
            className="block p-5 transition-colors hover:bg-[#F9FAFB]"
          >
            <p className="text-xs font-medium text-[#6B7280]">
              Institution Payouts
            </p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{institutionPayout.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 space-y-1.5 border-t border-[#F3F4F6] pt-2.5 text-xs text-[#6B7280]">
              <div className="flex justify-between">
                <span>Sent to Universities</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {institutionPayoutList.length} payout
                  {institutionPayoutList.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Category</span>
                <span className="font-medium text-[#374151]">Institutional</span>
              </div>
            </div>
          </Link>

          <Link
            href="/admin/expenses"
            className="block p-5 transition-colors hover:bg-[#F9FAFB]"
          >
            <p className="text-xs font-medium text-[#6B7280]">
              Sub-Vendor Payouts
            </p>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{subVendorPayout.toLocaleString("en-IN")}
            </p>
            <div className="mt-3 space-y-1.5 border-t border-[#F3F4F6] pt-2.5 text-xs text-[#6B7280]">
              <div className="flex justify-between">
                <span>Partner Remittances</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {subVendorPayoutList.length} payout
                  {subVendorPayoutList.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Category</span>
                <span className="font-medium text-[#374151]">Partner Share</span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Applications & Recent Invoices */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Recent Student Applications
            </h2>
            <Link
              href="/admin/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:underline"
            >
              Open All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {submittedApps.slice(0, 5).map((app) => (
              <Link
                key={app.id}
                href="/admin/applications"
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-[#F9FAFB]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-medium text-[#6D28D9] tabular-nums">
                      {app.appRef}
                    </span>
                    <span className="text-sm font-medium text-[#111827]">
                      {app.firstName} {app.lastName}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#6B7280] truncate">
                    {app.vendorName} · {app.universityName}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-xs font-medium text-[#374151]">
                    {app.status}
                  </span>
                  <span className="text-xs text-[#9CA3AF] tabular-nums">
                    {formatDateShort(app.updatedAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-5 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Recent Invoices
            </h2>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:underline"
            >
              Manage
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {invoices.slice(0, 5).map((inv) => (
              <Link
                key={inv.id}
                href="/admin/payments"
                className="flex items-center justify-between gap-2 px-5 py-3 hover:bg-[#F9FAFB]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#111827] truncate">
                    {inv.particular}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B7280] truncate">
                    {inv.vendorName}
                    {inv.studentName ? ` · ${inv.studentName}` : ""} ·{" "}
                    {inv.invoiceDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold text-[#111827] tabular-nums">
                    ₹{inv.amountInvoiced.toLocaleString("en-IN")}
                  </p>
                  <span
                    className={`text-xs font-medium ${
                      inv.paymentStatus === "Paid" ||
                      inv.paymentStatus === "Reconciled"
                        ? "text-[#137333]"
                        : "text-[#9A6819]"
                    }`}
                  >
                    {inv.paymentStatus === "Pending Reconciliation"
                      ? "Pending"
                      : inv.paymentStatus}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
