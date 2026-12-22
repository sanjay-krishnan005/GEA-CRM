"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FolderCheck,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort } from "@/lib/utils/format";

export function OperationDashboardPortal() {
  const { applications, operationNotes } = useCrmStore();

  const totalApplications = applications.length;
  const pendingVerificationCount = applications.filter(
    (a) => a.status === "Pending Verification"
  ).length;
  const docsRequiringCorrectionCount =
    applications.filter((a) => a.status === "Resubmit Requested").length +
    applications.reduce(
      (sum, a) => sum + a.documents.filter((d) => !d.verifiedByOps).length,
      0
    );
  const inProcessCount = applications.filter(
    (a) =>
      a.status === "Verified by GEA-SK" ||
      a.workflowStage === "Super Admin & Operation" ||
      a.workflowStage === "University"
  ).length;
  const openNotes = operationNotes.filter((n) => n.status === "Open");
  const completedCount = applications.filter(
    (a) => a.status === "Approved Offers" || Boolean(a.enrolledAt)
  ).length;

  const kpiCards = [
    {
      label: "Total applications",
      value: totalApplications,
      href: "/operation/applications",
      icon: FileCheck2,
      border: "border-[#99F6E4]",
      iconBg: "bg-[#0F766E] text-white",
      text: "text-[#134E4A]",
    },
    {
      label: "Pending verification",
      value: pendingVerificationCount,
      href: "/operation/applications",
      icon: Clock,
      border: "border-[#FCD34D]",
      iconBg: "bg-[#D97706] text-white",
      text: "text-[#92400E]",
    },
    {
      label: "Documents requiring correction",
      value: docsRequiringCorrectionCount,
      href: "/operation/documents",
      icon: AlertCircle,
      border: "border-[#FDE68A]",
      iconBg: "bg-[#B45309] text-white",
      text: "text-[#92400E]",
    },
    {
      label: "Applications in process",
      value: inProcessCount,
      href: "/operation/applications",
      icon: Send,
      border: "border-[#5EEAD4]",
      iconBg: "bg-[#0F766E] text-white",
      text: "text-[#134E4A]",
    },
    {
      label: "Follow-ups pending",
      value: openNotes.length,
      href: "/operation/follow-ups",
      icon: ClipboardList,
      border: "border-[#CBD5E1]",
      iconBg: "bg-[#334155] text-white",
      text: "text-[#0F172A]",
    },
    {
      label: "Completed applications",
      value: completedCount,
      href: "/operation/reports",
      icon: FolderCheck,
      border: "border-[#86EFAC]",
      iconBg: "bg-[#16A34A] text-white",
      text: "text-[#14532D]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#F0FDFA]/90 px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full border border-[#5EEAD4] bg-[#CCFBF1] px-3 py-0.5 text-xs font-semibold text-[#134E4A]">
            Operations Console
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            Daily Operations Overview
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Check student documents, verify applications, forward to universities, and clear follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/operation/documents"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <ShieldCheck className="size-4 text-[#0F766E]" />
            Verify Documents
          </Link>
          <Link
            href="/operation/applications"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59]"
          >
            <FileCheck2 className="size-4" />
            Process Applications
          </Link>
        </div>
      </div>

      {/* Exact 6 Operational KPI Figures */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className={`rounded-2xl border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md flex items-center justify-between ${c.border}`}
            >
              <div>
                <p className="text-sm font-medium text-[#334155]">{c.label}</p>
                <p className={`mt-1.5 text-3xl font-bold tabular-nums ${c.text}`}>
                  {c.value}
                </p>
              </div>
              <div
                className={`inline-flex size-10 items-center justify-center rounded-xl shrink-0 ${c.iconBg}`}
              >
                <Icon className="size-5" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Queues */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Applications to Process
            </h2>
            <Link
              href="/operation/applications"
              className="text-sm font-semibold text-[#0F766E] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-[#F0FDFA]/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#115E59]">
                      {app.appRef}
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">
                    {app.vendorName} → {app.universityName}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-medium text-[#92400E]">
                    {app.status}
                  </span>
                  <span className="text-xs text-[#475569]">
                    {formatDateShort(app.updatedAt)}
                  </span>
                  <Link
                    href="/operation/applications"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] hover:underline"
                  >
                    Open
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] lg:col-span-5 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Pending Follow-ups
            </h2>
            <Link
              href="/operation/follow-ups"
              className="text-sm font-semibold text-[#0F766E] hover:underline"
            >
              Manage All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {openNotes.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-[#475569]">
                <CheckCircle2 className="size-6 text-[#16A34A]" />
                All follow-ups completed.
              </div>
            ) : (
              openNotes.slice(0, 4).map((n) => (
                <div key={n.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#115E59]">
                      {n.appRef}
                    </span>
                    <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#115E59]">
                      {n.targetRole} · Due {n.followUpDate}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F172A]">{n.note}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
