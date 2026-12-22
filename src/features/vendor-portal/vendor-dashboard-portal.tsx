"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  Calendar,
  Clock,
  CreditCard,
  FileText,
  FolderOpen,
  GraduationCap,
  Percent,
  Plus,
  Wallet,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";

export function VendorDashboardPortal() {
  const { profile, activePartner, applications, commissions, loginHistory } =
    useVendorPortal();

  const totalCount = applications.length;
  const inProcessCount = applications.filter(
    (a) =>
      a.status === "Pending Verification" ||
      a.status === "Resubmit Requested" ||
      a.status === "Verified by GEA-SK"
  ).length;
  const offersReceivedCount = applications.filter(
    (a) =>
      a.status === "Approved Offers" ||
      a.offerStatus === "Conditional Offer" ||
      a.offerStatus === "Unconditional Offer"
  ).length;
  const enrolledCount = applications.filter((a) =>
    Boolean(a.enrolledAt)
  ).length;

  const commissionEarned = commissions.reduce(
    (sum, c) => sum + c.commissionAmount,
    0
  );
  const commissionPending = commissions
    .filter((c) => c.stage !== "Settled")
    .reduce((sum, c) => sum + c.commissionAmount, 0);

  const statCards = [
    {
      label: "My applications",
      value: String(totalCount),
      href: "/vendor/applications",
      icon: FileText,
      cardBg: "bg-gradient-to-br from-white to-[#E8F0FE]/70 border-[#BFDBFE]",
      iconStyle: "bg-[#1A73E8] text-white",
      valueColor: "text-[#1967D2]",
    },
    {
      label: "Applications in process",
      value: String(inProcessCount),
      href: "/vendor/applications",
      icon: Clock,
      cardBg: "bg-gradient-to-br from-white to-[#FFFBEB]/80 border-[#FDE68A]",
      iconStyle: "bg-[#D97706] text-white",
      valueColor: "text-[#92400E]",
    },
    {
      label: "Offers received",
      value: String(offersReceivedCount),
      href: "/vendor/applications",
      icon: Award,
      cardBg: "bg-gradient-to-br from-white to-[#ECFDF5]/80 border-[#A7F3D0]",
      iconStyle: "bg-[#16A34A] text-white",
      valueColor: "text-[#14532D]",
    },
    {
      label: "Students enrolled",
      value: String(enrolledCount),
      href: "/vendor/applications",
      icon: GraduationCap,
      cardBg: "bg-gradient-to-br from-white to-[#F0FDFA]/80 border-[#99F6E4]",
      iconStyle: "bg-[#0F766E] text-white",
      valueColor: "text-[#134E4A]",
    },
    {
      label: "Commission earned",
      value: `₹${commissionEarned.toLocaleString("en-IN")}`,
      href: "/vendor/commission",
      icon: Percent,
      cardBg: "bg-gradient-to-br from-white to-[#ECFDF5]/80 border-[#86EFAC]",
      iconStyle: "bg-[#15803D] text-white",
      valueColor: "text-[#14532D]",
    },
    {
      label: "Commission pending",
      value: `₹${commissionPending.toLocaleString("en-IN")}`,
      href: "/vendor/commission",
      icon: Wallet,
      cardBg: "bg-gradient-to-br from-white to-[#EFF6FF]/80 border-[#BFDBFE]",
      iconStyle: "bg-[#1A73E8] text-white",
      valueColor: "text-[#1967D2]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Welcome Header */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#E8F0FE]/75 px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-[#475569]">Welcome back,</p>
            <span className="rounded-full border border-[#BFDBFE] bg-[#E8F0FE] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1967D2]">
              {activePartner.partnerCode}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            {profile.vendorName}
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            {profile.fullName} · Partner Console
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-xs font-medium text-[#334155]">
            <Calendar className="size-4 text-[#64748B]" />
            <span>22 Dec 2026</span>
          </div>
          <Link
            href="/vendor/payments"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <CreditCard className="size-4 text-[#1A73E8]" />
            Payments &amp; Invoices
          </Link>
          <Link
            href="/vendor/applications/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1A73E8] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#1557B0]"
          >
            <Plus className="size-4" />
            New Application
          </Link>
        </div>
      </div>

      {/* Exact 6 Partner KPI Figures */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md space-y-3 ${card.cardBg}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#334155]">
                  {card.label}
                </p>
                <div
                  className={`inline-flex size-9 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <p
                className={`text-3xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
              >
                {card.value}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Bottom 2-Column Section: Recent Applications + Recent Logins */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Recent Applications
            </h2>
            <Link
              href="/vendor/applications"
              className="text-sm font-semibold text-[#1A73E8] hover:underline"
            >
              View All ({totalCount})
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <FolderOpen className="size-9 text-[#94A3B8]" strokeWidth={1.5} />
              <p className="text-sm text-[#475569]">
                No applications added yet.
              </p>
              <Link
                href="/vendor/applications/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1A73E8] px-4 text-sm font-medium text-white hover:bg-[#1557B0]"
              >
                <Plus className="size-4" />
                Add First Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#1A73E8]">
                        {app.appRef}
                      </span>
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </span>
                    </div>
                    <p className="truncate text-sm text-[#475569]">
                      {app.universityName} · {app.programName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="rounded-full bg-[#E8F0FE] px-3 py-1 text-xs font-medium text-[#1967D2]">
                      {app.status}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {formatDateShort(app.updatedAt)}
                    </span>
                    <Link
                      href="/vendor/applications"
                      className="text-sm font-semibold text-[#1A73E8] hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-4 self-start overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Recent Logins
            </h2>
            <Link
              href="/vendor/login-history"
              className="text-sm font-semibold text-[#1A73E8] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="px-5 py-2">
            <div className="grid grid-cols-3 border-b border-[#E2E8F0] py-2.5 text-xs font-semibold text-[#475569]">
              <span className="col-span-2">Date &amp; Time</span>
              <span className="text-right">Status</span>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {loginHistory.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-3 items-center py-3 text-xs"
                >
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-[#0F172A]">
                      {entry.dateLabel}
                    </p>
                    <p className="text-xs text-[#64748B]">{entry.timeAndIp}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
                      {entry.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
