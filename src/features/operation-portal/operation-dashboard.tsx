"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateShort } from "@/lib/utils/format";

export function OperationDashboardPortal() {
  const { applications, operationNotes } = useCrmStore();

  const pendingVerificationCount = applications.filter(
    (a) =>
      a.status === "Pending Verification" || a.status === "Resubmit Requested"
  ).length;

  const forwardedToUniCount = applications.filter(
    (a) =>
      a.workflowStage === "University" ||
      a.workflowStage === "Offer Received" ||
      a.workflowStage === "Commission Statement" ||
      a.workflowStage === "Review & Settlement"
  ).length;

  const uncheckedDocsCount = applications.reduce(
    (sum, a) => sum + a.documents.filter((d) => !d.verifiedByOps).length,
    0
  );

  const openNotes = operationNotes.filter((n) => n.status === "Open");

  const kpiCards = [
    {
      label: "Pending Verification",
      value: pendingVerificationCount,
      icon: Clock,
      border: "border-[#FCD34D]",
      iconBg: "bg-[#D97706] text-white",
      text: "text-[#92400E]",
    },
    {
      label: "Documents Unchecked",
      value: uncheckedDocsCount,
      icon: ShieldCheck,
      border: "border-[#93C5FD]",
      iconBg: "bg-[#2563EB] text-white",
      text: "text-[#1E3A8A]",
    },
    {
      label: "Forwarded to University",
      value: forwardedToUniCount,
      icon: Send,
      border: "border-[#86EFAC]",
      iconBg: "bg-[#16A34A] text-white",
      text: "text-[#14532D]",
    },
    {
      label: "Open Follow-ups",
      value: openNotes.length,
      icon: ClipboardList,
      border: "border-[#DDD6FE]",
      iconBg: "bg-[#6D28D9] text-white",
      text: "text-[#4C1D95]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-r from-white via-white to-[#EFF6FF]/80 px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="rounded-full border border-[#93C5FD] bg-[#DBEAFE] px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
            Operations &amp; Verification
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
            Operation Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#475569]">
            Review partner applications, verify single-entry documents, coordinate with Universities, and track follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/operation/documents"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <ShieldCheck className="size-3.5 text-[#2563EB]" />
            Verify Documents ({uncheckedDocsCount})
          </Link>
          <Link
            href="/operation/applications"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <FileCheck2 className="size-3.5" />
            Review Applications
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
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

      {/* Queues */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Applications Awaiting Operations Action
            </h2>
            <Link
              href="/operation/applications"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {applications.slice(0, 5).map((app) => (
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Open
                    <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-5 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Open Notes &amp; Follow-ups
            </h2>
            <Link
              href="/operation/follow-ups"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {openNotes.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-xs text-[#475569]">
                <CheckCircle2 className="size-6 text-[#16A34A]" />
                All follow-ups completed.
              </div>
            ) : (
              openNotes.slice(0, 4).map((n) => (
                <div key={n.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {n.appRef}
                    </span>
                    <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[11px] font-semibold text-[#4C1D95]">
                      {n.targetRole} · Due {n.followUpDate}
                    </span>
                  </div>
                  <p className="text-xs text-[#0F172A]">{n.note}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
