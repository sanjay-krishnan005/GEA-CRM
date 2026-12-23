"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, FileCheck2 } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { StudentAppStatus } from "@/features/crm-store/crm-types";
import { formatDateShort } from "@/lib/utils/format";

function getPlainStatusLabel(status: StudentAppStatus) {
  switch (status) {
    case "Pending Verification":
      return { label: "Needs Check", cls: "bg-[#ECFDF5] text-[#065F46]" };
    case "Resubmit Requested":
      return { label: "Waiting for Partner", cls: "bg-[#FEF7E0] text-[#9A6819]" };
    case "Verified by GEA-SK":
      return { label: "Sent to University", cls: "bg-[#E6F4EA] text-[#137333]" };
    case "Approved Offers":
      return { label: "Offer Issued", cls: "bg-[#E6F4EA] text-[#137333]" };
    case "Rejected":
      return { label: "Rejected", cls: "bg-[#FCE8E6] text-[#C5221F]" };
    default:
      return { label: status, cls: "bg-[#F3F4F6] text-[#374151]" };
  }
}

export function OperationDashboardPortal() {
  const { applications, operationNotes, toggleOperationNoteStatus } =
    useCrmStore();
  const [doneNotice, setDoneNotice] = useState<string | null>(null);

  const submittedApps = useMemo(
    () => applications.filter((a) => a.status !== "Draft"),
    [applications]
  );

  const waitingCheckCount = submittedApps.filter(
    (a) =>
      a.status === "Pending Verification" || a.status === "Resubmit Requested"
  ).length;

  const sentToUniCount = submittedApps.filter(
    (a) =>
      a.status === "Verified by GEA-SK" || a.workflowStage === "University"
  ).length;

  const completedCount = submittedApps.filter(
    (a) => a.status === "Approved Offers" || Boolean(a.enrolledAt)
  ).length;

  const openNotes = operationNotes.filter((n) => n.status === "Open");

  const metrics = [
    {
      label: "Applications Received",
      value: submittedApps.length,
      hint: "Submitted by Partners",
      href: "/operation/applications",
    },
    {
      label: "Waiting for Check",
      value: waitingCheckCount,
      hint: "Needs your review",
      href: "/operation/applications",
    },
    {
      label: "Sent to University",
      value: sentToUniCount,
      hint: "Checked & forwarded",
      href: "/operation/applications",
    },
    {
      label: "Offers & Admitted",
      value: completedCount,
      hint: "University approved",
      href: "/operation/reports",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Direct Workspace Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Operations Overview
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Verify submitted student applications, approve documents, and forward to universities.
          </p>
        </div>

        <Link
          href="/operation/applications"
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 text-sm font-medium text-white hover:bg-[#115E59] shrink-0"
        >
          <FileCheck2 className="size-4" />
          Check Applications
        </Link>
      </div>

      {doneNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#E6F4EA] px-4 py-2.5 text-sm font-medium text-[#137333]">
          <CheckCircle2 className="size-4 shrink-0" />
          {doneNotice}
        </div>
      )}

      {/* Grouped Operations KPI Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          {metrics.map((c) => (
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

      {/* Main Work Area */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Applications to Check ({submittedApps.length})
            </h2>
            <Link
              href="/operation/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
            >
              See All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {submittedApps.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-[#6B7280]">
                No applications waiting right now.
              </div>
            ) : (
              submittedApps.slice(0, 5).map((app) => {
                const badge = getPlainStatusLabel(app.status);
                return (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-[#F9FAFB]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-[#0F766E] tabular-nums">
                          {app.appRef}
                        </span>
                        <span className="text-sm font-medium text-[#111827]">
                          {app.firstName} {app.lastName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B7280] truncate">
                        {app.vendorName} → {app.universityName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs text-[#9CA3AF] tabular-nums">
                        {formatDateShort(app.updatedAt)}
                      </span>
                      <Link
                        href="/operation/applications"
                        className="inline-flex h-8 items-center rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6]"
                      >
                        Open
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-5 overflow-hidden self-start">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#111827]">
              Pending Follow-ups ({openNotes.length})
            </h2>
            <Link
              href="/operation/follow-ups"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
            >
              Manage All
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {openNotes.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-[#6B7280] flex flex-col items-center gap-2">
                <CheckCircle2 className="size-5 text-[#137333]" />
                All follow-ups completed!
              </div>
            ) : (
              openNotes.slice(0, 4).map((note) => (
                <div
                  key={note.id}
                  className="flex items-start justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#0F766E] tabular-nums">
                        {note.appRef}
                      </span>
                      <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
                        {note.targetRole === "Vendor"
                          ? "For Partner"
                          : note.targetRole === "University"
                            ? "For University"
                            : "Internal Note"}
                      </span>
                    </div>
                    <p className="text-sm text-[#111827]">{note.note}</p>
                    <p className="text-xs text-[#6B7280] tabular-nums">
                      {note.studentName} · Due {note.followUpDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleOperationNoteStatus(note.id);
                      setDoneNotice(
                        `Marked follow-up for ${note.appRef} as done.`
                      );
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#137333] hover:bg-[#E6F4EA] shrink-0 cursor-pointer"
                  >
                    <Check className="size-3.5" />
                    Done
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
