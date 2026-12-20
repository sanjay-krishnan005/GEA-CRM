"use client";

import React, { useMemo } from "react";
import { BarChart3, Download, GraduationCap } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";

export function UniversityReportsPortal() {
  const { applications } = useCrmStore();

  const received = applications.filter((a) => a.status !== "Draft");
  const offersCount = received.filter(
    (a) =>
      a.offerStatus === "Conditional Offer" ||
      a.offerStatus === "Unconditional Offer" ||
      a.status === "Approved Offers"
  ).length;
  const enrolledCount = received.filter((a) => Boolean(a.enrolledAt)).length;

  const byProgram = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of received) {
      map.set(app.programName, (map.get(app.programName) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [received]);

  function handleExportCsv() {
    const header =
      "App Ref,Student,Nationality,Study Level,Program,Intake,Offer Status,Enrolled";
    const rows = received.map((a) =>
      [
        a.appRef,
        `"${a.firstName} ${a.lastName}"`,
        a.nationality,
        `"${a.studyLevel}"`,
        `"${a.programName}"`,
        `"${a.targetIntake}"`,
        `"${a.offerStatus ?? "Pending"}"`,
        a.enrolledAt ? "Yes" : "No",
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gea-sk-university-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            University Admissions Report
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Intake conversion summary across received applications, issued offers, and confirmed enrolments.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
        >
          <Download className="mr-1.5 size-3.5" />
          Export Report CSV
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#93C5FD] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Total Received
          </p>
          <p className="mt-1 text-2xl font-bold text-[#1E3A8A] tabular-nums">
            {received.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#86EFAC] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#334155]">
            Offers Issued
          </p>
          <p className="mt-1 text-2xl font-bold text-[#166534] tabular-nums">
            {offersCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <p className="text-xs font-semibold text-[#4C1D95]">
            Confirmed Enrolments
          </p>
          <p className="mt-1 text-2xl font-bold text-[#4C1D95] tabular-nums">
            {enrolledCount}
          </p>
        </div>
      </section>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <BarChart3 className="size-4 text-[#2563EB]" />
            Applications by Program
          </h2>
        </div>
        <div className="divide-y divide-[#E2E8F0] p-4 text-xs sm:text-[13px]">
          {byProgram.map(([prog, count]) => (
            <div
              key={prog}
              className="flex items-center justify-between py-2.5"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
                <GraduationCap className="size-4 text-[#2563EB]" />
                {prog}
              </span>
              <span className="rounded-full bg-[#DBEAFE] px-3 py-0.5 font-mono font-bold text-[#1E3A8A]">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
