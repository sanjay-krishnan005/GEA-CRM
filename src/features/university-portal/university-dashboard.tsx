"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { isUniversityVisibleApplication } from "@/features/university-portal/university-visibility";
import { NeutralToneBadge } from "@/components/common/status-badge";

function getAdmissionStageBadge(app: {
  enrolledAt?: string;
  offerStatus?: string;
  workflowStage: string;
}) {
  if (app.enrolledAt) {
    return { label: "Enrolled", tone: "success" as const };
  }
  if (
    app.offerStatus === "Conditional Offer" ||
    app.offerStatus === "Unconditional Offer"
  ) {
    return { label: app.offerStatus, tone: "success" as const };
  }
  if (app.offerStatus === "More Docs Requested") {
    return { label: "Docs Requested", tone: "warning" as const };
  }
  if (app.offerStatus === "Rejected") {
    return { label: "Rejected", tone: "danger" as const };
  }
  if (app.workflowStage === "Offer Received") {
    return { label: "Offer Released", tone: "success" as const };
  }
  return { label: "Needs Decision", tone: "warning" as const };
}

export function UniversityDashboardPortal() {
  const { activeUser } = useRoleContext();
  const { applications } = useCrmStore();

  const receivedApps = useMemo(
    () => applications.filter(isUniversityVisibleApplication),
    [applications]
  );

  const awaitingReview = useMemo(
    () =>
      receivedApps.filter(
        (a) =>
          !a.enrolledAt &&
          a.offerStatus !== "Conditional Offer" &&
          a.offerStatus !== "Unconditional Offer" &&
          a.offerStatus !== "Rejected"
      ).length,
    [receivedApps]
  );

  const offersIssued = useMemo(
    () =>
      receivedApps.filter(
        (a) =>
          a.offerStatus === "Conditional Offer" ||
          a.offerStatus === "Unconditional Offer"
      ).length,
    [receivedApps]
  );

  const enrolledCount = useMemo(
    () => receivedApps.filter((a) => Boolean(a.enrolledAt)).length,
    [receivedApps]
  );

  const conversionRate = useMemo(
    () =>
      receivedApps.length > 0
        ? Math.round((offersIssued / receivedApps.length) * 100)
        : 0,
    [offersIssued, receivedApps.length]
  );

  const kpis = [
    {
      label: "Applications received",
      value: receivedApps.length,
      hint: "Verified by GEA Operations",
      href: "/university/applications",
    },
    {
      label: "Under review",
      value: awaitingReview,
      hint: "Waiting for decision",
      href: "/university/applications",
    },
    {
      label: "Offers released",
      value: offersIssued,
      hint: "Conditional or unconditional",
      href: "/university/offers",
    },
    {
      label: "Students enrolled",
      value: enrolledCount,
      hint: "Confirmed intake",
      href: "/university/enrolment",
    },
    {
      label: "Conversion rate",
      value: `${conversionRate}%`,
      hint: "Applicants with offers",
      href: "/university/reports",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Direct Workspace Header Row */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
              {activeUser.organizationName ?? "Partner University"} Admissions Desk
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-xs font-medium text-[#6B7280]">
              <ShieldCheck className="size-3.5 text-[#9A5B13]" />
              Agency details private
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Review verified student files, release offer letters, and confirm enrolments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/university/offers"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#374151] transition-colors hover:bg-[#F9FAFB]"
          >
            Offers ({offersIssued})
          </Link>
          <Link
            href="/university/applications"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#9A5B13] px-4 text-sm font-medium text-white transition-colors hover:bg-[#7C470D]"
          >
            Review Applications
            <ArrowRight className="ml-1.5 size-4" />
          </Link>
        </div>
      </section>

      {/* Grouped Admission KPI Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-5 lg:divide-y-0 lg:divide-x">
          {kpis.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="block px-5 py-4 transition-colors hover:bg-[#F9FAFB]"
            >
              <p className="text-xs font-medium text-[#6B7280]">{item.label}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">{item.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Received Student Applications */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Received Student Applications ({receivedApps.length})
            </h2>
            <p className="text-xs text-[#6B7280]">
              Pre-checked by GEA Operations and ready for admissions review.
            </p>
          </div>
          <Link
            href="/university/applications"
            className="text-xs font-medium text-[#9A5B13] hover:underline"
          >
            Open Review Queue →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-medium text-[#6B7280]">
              <tr>
                <th className="px-5 py-3">Application ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Program &amp; Intake</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-5 py-3 text-right">Next Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {receivedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-[#6B7280]"
                  >
                    No student applications have been forwarded for review yet.
                  </td>
                </tr>
              ) : (
                receivedApps.map((app) => {
                  const badge = getAdmissionStageBadge(app);
                  return (
                    <tr key={app.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-5 py-3 font-mono text-xs font-medium text-[#9A5B13] tabular-nums">
                        {app.appRef}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#111827]">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {app.nationality}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#374151]">
                        <p className="font-medium text-[#111827]">
                          {app.programName}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {app.targetIntake}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <NeutralToneBadge
                          label={badge.label}
                          tone={badge.tone}
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href="/university/applications"
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F3F4F6]"
                        >
                          Review Student
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
