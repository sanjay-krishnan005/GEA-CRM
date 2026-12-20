"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  XCircle,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort } from "@/lib/utils/format";

export function UniversityDashboardPortal() {
  const { applications } = useCrmStore();

  const receivedApps = applications.filter((a) => a.status !== "Draft");
  const awaitingReview = receivedApps.filter(
    (a) => a.workflowStage === "University" && a.status !== "Rejected"
  ).length;
  const offersIssued = receivedApps.filter(
    (a) =>
      a.offerStatus === "Conditional Offer" ||
      a.offerStatus === "Unconditional Offer" ||
      a.status === "Approved Offers"
  ).length;
  const enrolledCount = receivedApps.filter((a) => Boolean(a.enrolledAt)).length;
  const rejectedCount = receivedApps.filter(
    (a) => a.status === "Rejected"
  ).length;

  const kpiCards = [
    {
      label: "Awaiting Admissions Review",
      value: awaitingReview,
      icon: Clock,
      border: "border-[#93C5FD]",
      iconBg: "bg-[#2563EB] text-white",
      text: "text-[#1E3A8A]",
    },
    {
      label: "Offers Issued",
      value: offersIssued,
      icon: Award,
      border: "border-[#86EFAC]",
      iconBg: "bg-[#16A34A] text-white",
      text: "text-[#14532D]",
    },
    {
      label: "Confirmed Enrolments",
      value: enrolledCount,
      icon: CheckCircle2,
      border: "border-[#DDD6FE]",
      iconBg: "bg-[#6D28D9] text-white",
      text: "text-[#4C1D95]",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      border: "border-[#FCA5A5]",
      iconBg: "bg-[#DC2626] text-white",
      text: "text-[#991B1B]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#EFF6FF]/80 px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full border border-[#93C5FD] bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
            Admissions &amp; Enrolment Portal
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            University Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Review verified student applications, inspect approved documents, issue Conditional/Unconditional offers, and confirm enrolments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/university/offers"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <Award className="size-3.5 text-[#16A34A]" />
            Offers &amp; Admission ({offersIssued})
          </Link>
          <Link
            href="/university/applications"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <FileCheck2 className="size-3.5" />
            Review Applications
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`rounded-2xl border bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-between ${c.border}`}
            >
              <div>
                <p className="text-xs font-semibold text-[#334155]">
                  {c.label}
                </p>
                <p className={`mt-1.5 text-3xl font-bold tabular-nums ${c.text}`}>
                  {c.value}
                </p>
              </div>
              <div
                className={`inline-flex size-10 items-center justify-center rounded-xl ${c.iconBg}`}
              >
                <Icon className="size-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Received Applications Queue */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <GraduationCap className="size-4 text-[#2563EB]" />
            Received Student Applications ({receivedApps.length})
          </h2>
          <Link
            href="/university/applications"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Open Review Queue
          </Link>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {receivedApps.slice(0, 6).map((app) => (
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
                <p className="text-xs text-[#475569]">
                  {app.programName} · {app.targetIntake} · {app.nationality}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
                  {app.offerStatus && app.offerStatus !== "Pending"
                    ? app.offerStatus
                    : app.workflowStage}
                </span>
                <span className="text-xs text-[#475569]">
                  {formatDateShort(app.updatedAt)}
                </span>
                <Link
                  href="/university/applications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Review
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
