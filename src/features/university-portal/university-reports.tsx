"use client";

import React, { useMemo } from "react";
import { BarChart3, CalendarClock, Download, GraduationCap } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { isUniversityVisibleApplication } from "@/features/university-portal/university-visibility";
import { Button } from "@/components/ui/button";

export function UniversityReportsPortal() {
  const { applications } = useCrmStore();

  const received = useMemo(
    () => applications.filter(isUniversityVisibleApplication),
    [applications]
  );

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

  const byIntake = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of received) {
      map.set(app.targetIntake, (map.get(app.targetIntake) ?? 0) + 1);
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Admissions Reports
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Intake conversion across verified applications, offers released, and enrolments.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          className="h-9 rounded-lg bg-[#B45309] px-4 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
        >
          <Download className="mr-1.5 size-3.5" />
          Export CSV
        </Button>
      </div>

      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Verified Applications Received</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {received.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Offers Released</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {offersCount}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Confirmed Enrolments</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              {enrolledCount}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <BarChart3 className="size-4 text-[#B45309]" />
              Applications by Program
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] px-5 py-2 text-sm">
            {byProgram.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#475569]">
                No program data yet.
              </p>
            ) : (
              byProgram.map(([prog, count]) => (
                <div
                  key={prog}
                  className="flex items-center justify-between py-3"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                    <GraduationCap className="size-4 text-[#B45309]" />
                    {prog}
                  </span>
                  <span className="rounded-full bg-[#FEF3C7] px-3 py-0.5 font-mono text-xs font-bold text-[#78350F]">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <CalendarClock className="size-4 text-[#B45309]" />
              Applications by Intake
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6] px-5 py-2 text-sm">
            {byIntake.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#475569]">
                No intake data yet.
              </p>
            ) : (
              byIntake.map(([intake, count]) => (
                <div
                  key={intake}
                  className="flex items-center justify-between py-3"
                >
                  <span className="font-medium text-[#0F172A]">{intake}</span>
                  <span className="rounded-full bg-[#FEF3C7] px-3 py-0.5 font-mono text-xs font-bold text-[#78350F]">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
