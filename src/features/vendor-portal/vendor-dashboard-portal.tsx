"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Plus,
  XCircle,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";

export function VendorDashboardPortal() {
  const { profile, activePartner, applications, loginHistory } = useVendorPortal();

  const totalCount = applications.length;
  const pendingCount = applications.filter(
    (a) => a.status === "Pending Verification" || a.status === "Resubmit Requested"
  ).length;
  const verifiedCount = applications.filter(
    (a) => a.status === "Verified by GEA-SK" || a.status === "Approved Offers"
  ).length;
  const rejectedCount = applications.filter((a) => a.status === "Rejected").length;

  const statCards = [
    {
      label: "My Applications",
      value: totalCount,
      icon: FileText,
      cardBg: "bg-gradient-to-br from-white to-[#EFF6FF]/60 border-[#BFDBFE]/80",
      iconStyle: "bg-[#2563EB] text-white",
      valueColor: "text-[#1E3A8A]",
    },
    {
      label: "Pending Verification",
      value: pendingCount,
      icon: Clock,
      cardBg: "bg-gradient-to-br from-white to-[#FFFBEB]/70 border-[#FDE68A]/80",
      iconStyle: "bg-[#D97706] text-white",
      valueColor: "text-[#92400E]",
    },
    {
      label: "Verified & Offers",
      value: verifiedCount,
      icon: CheckCircle2,
      cardBg: "bg-gradient-to-br from-white to-[#ECFDF5]/70 border-[#A7F3D0]/80",
      iconStyle: "bg-[#16A34A] text-white",
      valueColor: "text-[#14532D]",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      cardBg: "bg-gradient-to-br from-white to-[#FEF2F2]/70 border-[#FECACA]/80",
      iconStyle: "bg-[#DC2626] text-white",
      valueColor: "text-[#991B1B]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Card */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-r from-white via-white to-[#EFF6FF]/70 px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium text-[#64748B]">Welcome back,</p>
            <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8]">
              {activePartner.partnerCode}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
            {profile.vendorName}
          </h1>
          <p className="mt-0.5 text-[13px] text-[#475569]">
            {profile.fullName} · Partner Workspace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-medium text-[#334155]">
            <Calendar className="size-3.5 text-[#64748B]" />
            <span>20 Dec 2026</span>
          </div>
          <Link
            href="/vendor/payments"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <FileText className="size-3.5 text-[#2563EB]" />
            Invoices &amp; Payments
          </Link>
          <Link
            href="/vendor/applications/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-xs hover:bg-[#1D4ED8]"
          >
            <Plus className="size-3.5" />
            New Application
          </Link>
        </div>
      </div>

      {/* 4 Color-Coded KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3 ${card.cardBg}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#475569]">
                  {card.label}
                </p>
                <div
                  className={`inline-flex size-8 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon className="size-4" />
                </div>
              </div>
              <p
                className={`text-3xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
              >
                {card.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Bottom 2-Column Section: Recent Applications + Recent Logins */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Recent Applications
            </h2>
            <Link
              href="/vendor/applications"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              View All ({totalCount})
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <FolderOpen className="size-8 text-[#94A3B8]" strokeWidth={1.5} />
              <p className="text-xs text-[#64748B]">
                No applications found in your queue.
              </p>
              <Link
                href="/vendor/applications/new"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="size-3.5" />
                Submit First Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F8FAFC]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#2563EB]">
                        {app.appRef}
                      </span>
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#64748B]">
                      {app.universityName} · {app.programName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                      {app.status}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {formatDateShort(app.updatedAt)}
                    </span>
                    <Link
                      href="/vendor/applications"
                      className="text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-4 self-start overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Recent Logins
            </h2>
            <Link
              href="/vendor/login-history"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="px-5 py-2">
            <div className="grid grid-cols-3 border-b border-[#F1F5F9] py-2 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              <span className="col-span-2">DATE / TIME</span>
              <span className="text-right">STATUS</span>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {loginHistory.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-3 items-center py-3 text-xs"
                >
                  <div className="col-span-2">
                    <p className="font-semibold text-[#0F172A]">
                      {entry.dateLabel}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {entry.timeAndIp}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-medium text-[#166534]">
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
