"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, FolderOpen, Plus } from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import type { StudentAppStatus } from "@/features/crm-store/crm-types";
import { formatDateShort } from "@/lib/utils/format";

function getPlainVendorStatus(status: StudentAppStatus) {
  switch (status) {
    case "Pending Verification":
      return { label: "Submitted", cls: "bg-[#E8F0FE] text-[#174EA6]" };
    case "Resubmit Requested":
      return { label: "Needs Your Fix", cls: "bg-[#FEF7E0] text-[#9A6819]" };
    case "Verified by GEA-SK":
      return { label: "Verified · At Uni", cls: "bg-[#E6F4EA] text-[#137333]" };
    case "Approved Offers":
      return { label: "Offer Issued", cls: "bg-[#E6F4EA] text-[#137333]" };
    case "Rejected":
      return { label: "Rejected", cls: "bg-[#FCE8E6] text-[#C5221F]" };
    default:
      return { label: "Draft", cls: "bg-[#F3F4F6] text-[#374151]" };
  }
}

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

  const metrics = [
    {
      label: "My Applications",
      value: String(totalCount),
      hint: "All student records",
      href: "/vendor/applications",
    },
    {
      label: "In Process",
      value: String(inProcessCount),
      hint: "Review or university check",
      href: "/vendor/applications",
    },
    {
      label: "Offers Received",
      value: String(offersReceivedCount),
      hint: "Conditional or unconditional",
      href: "/vendor/applications",
    },
    {
      label: "Students Enrolled",
      value: String(enrolledCount),
      hint: "Confirmed intake",
      href: "/vendor/applications",
    },
    {
      label: "Commission Earned",
      value: `₹${commissionEarned.toLocaleString("en-IN")}`,
      hint: "Your total statements",
      href: "/vendor/commission",
    },
    {
      label: "Commission Pending",
      value: `₹${commissionPending.toLocaleString("en-IN")}`,
      hint: "Awaiting settlement",
      href: "/vendor/commission",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Direct Workspace Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
              {profile.vendorName}
            </h1>
            <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-xs font-medium text-[#374151]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            {profile.fullName} · Student applications, fee invoices, and commission statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/vendor/payments"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            <CreditCard className="size-4 text-[#6B7280]" />
            Payments &amp; Invoices
          </Link>
          <Link
            href="/vendor/applications/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1A73E8] px-3.5 text-sm font-medium text-white hover:bg-[#1557B0]"
          >
            <Plus className="size-4" />
            New Application
          </Link>
        </div>
      </div>

      {/* Grouped Partner KPI Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((card, idx) => (
            <Link
              key={card.label}
              href={card.href}
              className={`block px-5 py-4 transition-colors hover:bg-[#F9FAFB] ${
                idx >= 3 ? "lg:border-t lg:border-[#E5E7EB]" : ""
              } ${idx % 3 !== 0 ? "lg:border-l lg:border-[#E5E7EB]" : ""}`}
            >
              <p className="text-xs font-medium text-[#6B7280]">{card.label}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">{card.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Applications + Recent Logins */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Recent Applications
            </h2>
            <Link
              href="/vendor/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8] hover:underline"
            >
              View All ({totalCount})
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <FolderOpen className="size-8 text-[#9CA3AF]" strokeWidth={1.5} />
              <p className="text-sm text-[#6B7280]">No applications added yet.</p>
              <Link
                href="/vendor/applications/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1A73E8] px-4 text-sm font-medium text-white hover:bg-[#1557B0]"
              >
                <Plus className="size-4" />
                New Application
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F3F4F6]">
              {applications.slice(0, 5).map((app) => {
                const badge = getPlainVendorStatus(app.status);
                return (
                  <Link
                    key={app.id}
                    href="/vendor/applications"
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 hover:bg-[#F9FAFB]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-[#1A73E8] tabular-nums">
                          {app.appRef}
                        </span>
                        <span className="text-sm font-medium text-[#111827]">
                          {app.firstName} {app.lastName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B7280] truncate">
                        {app.universityName} · {app.programName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs text-[#9CA3AF] tabular-nums">
                        {formatDateShort(app.updatedAt)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-4 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Recent Logins
            </h2>
            <Link
              href="/vendor/login-history"
              className="text-xs font-medium text-[#1A73E8] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {loginHistory.slice(0, 4).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#111827] tabular-nums">
                    {entry.dateLabel}
                  </p>
                  <p className="text-xs text-[#6B7280] truncate tabular-nums">
                    {entry.timeAndIp}
                  </p>
                </div>
                <span className="rounded-md bg-[#E6F4EA] px-2 py-0.5 text-xs font-medium text-[#137333]">
                  {entry.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
