"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Percent,
  ShieldCheck,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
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
    return { label: "More Docs Requested", tone: "warning" as const };
  }
  if (app.offerStatus === "Rejected") {
    return { label: "Rejected", tone: "danger" as const };
  }
  if (app.workflowStage === "Offer Received") {
    return { label: "Offer Released", tone: "success" as const };
  }
  return { label: "Under Review", tone: "warning" as const };
}

export function UniversityDashboardPortal() {
  const { activeUser } = useRoleContext();
  const { applications } = useCrmStore();

  const receivedApps = useMemo(
    () =>
      applications.filter(
        (a) =>
          a.status !== "Draft" &&
          a.status !== "Pending Verification" &&
          a.status !== "Resubmit Requested" &&
          (a.workflowStage === "University" ||
            a.workflowStage === "Offer Received" ||
            a.workflowStage === "Commission Statement" ||
            a.workflowStage === "Review & Settlement" ||
            a.status === "Verified by GEA-SK" ||
            a.status === "Approved Offers" ||
            (Boolean(a.offerStatus) && a.offerStatus !== "Pending"))
      ),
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
      hint: "Verified files sent for review",
      icon: ClipboardList,
      borderClass: "border-[#CBD5E1]",
      textClass: "text-[#0F172A]",
      isGreen: false,
    },
    {
      label: "Applications under review",
      value: awaitingReview,
      hint: "Waiting for admission decision",
      icon: Clock,
      borderClass: "border-[#FCD34D]",
      textClass: "text-[#92400E]",
      isGreen: false,
    },
    {
      label: "Offers released",
      value: offersIssued,
      hint: "Conditional or unconditional offers",
      icon: Award,
      borderClass: "border-[#86EFAC]",
      textClass: "text-[#166534]",
      isGreen: true,
    },
    {
      label: "Students enrolled",
      value: enrolledCount,
      hint: "Confirmed university intake",
      icon: CheckCircle2,
      borderClass: "border-[#FDE68A]",
      textClass: "text-[#78350F]",
      isGreen: false,
    },
    {
      label: "Conversion rate",
      value: `${conversionRate}%`,
      hint: "Received files with offers",
      icon: Percent,
      borderClass: "border-[#CBD5E1]",
      textClass: "text-[#0F172A]",
      isGreen: false,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
            <GraduationCap className="size-3.5" />
            Admissions Overview
          </div>
          <h1 className="mt-1.5 text-xl font-bold text-[#0F172A]">
            {activeUser.organizationName ?? "Partner University"} Admissions Desk
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Review verified student applications, release offer letters, and confirm enrolments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/university/offers"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#FAF7F0]"
          >
            Offers &amp; Admission
          </Link>
          <Link
            href="/university/applications"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#B45309] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#92400E]"
          >
            Review Applications
            <ArrowRight className="ml-1.5 size-4" />
          </Link>
        </div>
      </section>

      <div className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs font-medium text-[#78350F]">
        <ShieldCheck className="size-4 shrink-0 text-[#B45309]" />
        Partner agency names, fee margins, and internal commissions remain hidden in the University Portal.
      </div>

      {/* Exact 5 Admission KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`rounded-2xl border ${item.borderClass} bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#475569]">
                  {item.label}
                </span>
                <span
                  className={`flex size-8 items-center justify-center rounded-lg ${
                    item.isGreen
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : "bg-[#FEF3C7] text-[#B45309]"
                  }`}
                >
                  <Icon className="size-4" />
                </span>
              </div>
              <p className={`mt-2 text-2xl font-bold tabular-nums ${item.textClass}`}>
                {item.value}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">{item.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Received Student Applications */}
      <section className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#FAF7F0] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Received Student Applications ({receivedApps.length})
            </h2>
            <p className="text-xs text-[#475569]">
              Pre-checked by GEA Operations and ready for your admissions decision.
            </p>
          </div>
          <Link
            href="/university/applications"
            className="text-sm font-semibold text-[#B45309] hover:underline"
          >
            Open Review Queue →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
              <tr>
                <th className="px-6 py-3">Application ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Program &amp; Intake</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-6 py-3 text-right">Next Step</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {receivedApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No student applications have been forwarded for review yet.
                  </td>
                </tr>
              ) : (
                receivedApps.map((app) => {
                  const badge = getAdmissionStageBadge(app);
                  return (
                    <tr key={app.id} className="hover:bg-[#FAF7F0]/60">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#92400E]">
                        {app.appRef}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#0F172A]">
                          {app.firstName} {app.lastName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {app.nationality}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-[#334155]">
                        <p className="font-medium text-[#0F172A]">
                          {app.programName}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {app.targetIntake}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <NeutralToneBadge
                          label={badge.label}
                          tone={badge.tone}
                        />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          href="/university/applications"
                          className="inline-flex h-8 items-center justify-center rounded-full bg-[#B45309] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#92400E]"
                        >
                          Open &amp; Decide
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
