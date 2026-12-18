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
  Search,
  XCircle,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";

export function VendorDashboardPortal() {
  const { profile, applications, loginHistory } = useVendorPortal();

  const totalCount = applications.length;
  const pendingCount = applications.filter(
    (a) => a.status === "Pending Verification" || a.status === "Resubmit Requested"
  ).length;
  const verifiedCount = applications.filter(
    (a) => a.status === "Verified by GEA-SK" || a.status === "Approved Offers"
  ).length;
  const rejectedCount = applications.filter((a) => a.status === "Rejected").length;

  const statCards = [
    { label: "MY APPLICATIONS", value: totalCount, icon: FileText },
    { label: "PENDING VERIFICATION", value: pendingCount, icon: Clock },
    { label: "VERIFIED APPLICATIONS", value: verifiedCount, icon: CheckCircle2 },
    { label: "REJECTED APPLICATIONS", value: rejectedCount, icon: XCircle },
  ];

  return (
    <div className="space-y-5">
      {/* Top Welcome Bar */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white px-5 py-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-[#6B7280]">Welcome back,</p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#111111]">
            {profile.vendorName}
          </h1>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Welcome, {profile.fullName} • {profile.roleLabel} Workspace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E5E7EB] bg-white px-3.5 text-xs font-medium text-[#111111]">
            <Calendar className="size-3.5 text-[#4B5563]" />
            <span>18 Dec 2026</span>
          </div>
          <Link
            href="/vendor/course-finder"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#111111] bg-white px-4 text-[11px] font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#F9FAFB]"
          >
            <Search className="size-3.5" />
            COURSE FINDER
          </Link>
          <Link
            href="/vendor/applications/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#111111] px-4 text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#262626]"
          >
            <Plus className="size-3.5" />
            NEW APPLICATION
          </Link>
        </div>
      </div>

      {/* 4 Clean KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-lg border border-[#E5E7EB] bg-white p-5 space-y-3"
            >
              <div className="inline-flex size-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[#374151]">
                <Icon className="size-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#111111] tabular-nums">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Bottom 2-Column Section: Recent Applications + Recent Logins */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E5E7EB] bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111111]">
              Recent Applications
            </h2>
            <Link
              href="/vendor/applications"
              className="text-xs font-medium text-[#4B5563] underline-offset-2 hover:text-[#111111] hover:underline"
            >
              View All ({totalCount})
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <FolderOpen className="size-8 text-[#9CA3AF]" strokeWidth={1.5} />
              <p className="text-xs text-[#6B7280]">
                No applications found in your queue.
              </p>
              <Link
                href="/vendor/applications/new"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#111111] px-3.5 text-xs font-medium text-white hover:bg-[#262626]"
              >
                <Plus className="size-3.5" />
                Submit First Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F3F4F6]">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F9FAFB]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#111111]">
                        {app.appRef}
                      </span>
                      <span className="text-xs font-semibold text-[#111111]">
                        {app.firstName} {app.lastName}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#6B7280]">
                      {app.universityName} · {app.programName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                      {app.status}
                    </span>
                    <span className="text-[11px] text-[#6B7280]">
                      {formatDateShort(app.updatedAt)}
                    </span>
                    <Link
                      href="/vendor/applications"
                      className="text-xs font-semibold text-[#111111] hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#E5E7EB] bg-white lg:col-span-4 self-start">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111111]">
              Recent Logins
            </h2>
            <Link
              href="/vendor/login-history"
              className="text-xs font-medium text-[#4B5563] underline-offset-2 hover:text-[#111111] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="px-5 py-2">
            <div className="grid grid-cols-3 border-b border-[#F3F4F6] py-2 text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
              <span className="col-span-2">DATE / TIME</span>
              <span className="text-right">STATUS</span>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {loginHistory.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-3 items-center py-3 text-xs"
                >
                  <div className="col-span-2">
                    <p className="font-semibold text-[#111111]">
                      {entry.dateLabel}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {entry.timeAndIp}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-medium text-[#166534]">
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
