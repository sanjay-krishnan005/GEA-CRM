"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  FolderOpen,
  GraduationCap,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function VendorReportsPortal() {
  const { applications } = useVendorPortal();
  const [timeframe, setTimeframe] = useState("This Month");
  const [statusInput, setStatusInput] = useState("all");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (appliedStatus !== "all" && a.status !== appliedStatus) return false;
      return true;
    });
  }, [applications, appliedStatus]);

  const submittedOrReview = filtered.filter(
    (a) => a.status === "Pending Verification" || a.status === "Resubmit Requested"
  ).length;
  const verifiedReady = filtered.filter(
    (a) => a.status === "Verified by GEA-SK"
  ).length;
  const approvedEnrolled = filtered.filter(
    (a) => a.status === "Approved Offers"
  ).length;

  const byUniversity = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of filtered) {
      counts.set(app.universityName, (counts.get(app.universityName) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [filtered]);

  const byDegreeLevel = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of filtered) {
      counts.set(app.studyLevel, (counts.get(app.studyLevel) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [filtered]);

  function handleExportCsv() {
    const header = "App Ref,Applicant,Program / Level,University,Date,Status";
    const lines = filtered.map(
      (a) =>
        `"${a.appRef}","${a.firstName} ${a.lastName}","${a.programName} (${a.studyLevel})","${a.universityName}","${formatDateShort(a.createdAt)}","${a.status}"`
    );
    const blob = new Blob([`${header}\n${lines.join("\n")}\n`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "GEA-SK_Vendor_Applications_Report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#0F172A]">
            <BarChart3 className="size-5 text-[#2563EB]" />
            Application Reports &amp; Analytics
          </h1>
          <p className="text-xs text-[#475569]">
            Track application flow, conversion metrics, and export reporting spreadsheets.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleExportCsv}
          className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
        >
          <Download className="mr-1.5 size-3.5" />
          Export to CSV
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white p-4 grid grid-cols-1 gap-3 md:grid-cols-12 items-end shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="md:col-span-4 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
            TIMEFRAME
          </label>
          <select
            aria-label="Timeframe"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="This Month">This Month</option>
            <option value="Last 3 Months">Last 3 Months</option>
            <option value="All Time">All Time</option>
          </select>
        </div>

        <div className="md:col-span-4 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
            STATUS
          </label>
          <select
            aria-label="Status filter"
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Resubmit Requested">Resubmit Requested</option>
            <option value="Verified by GEA-SK">Verified by GEA-SK</option>
            <option value="Approved Offers">Approved Offers</option>
            <option value="Rejected">Rejected</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="md:col-span-4 flex items-center gap-2">
          <Button
            type="button"
            onClick={() => setAppliedStatus(statusInput)}
            className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Filter className="mr-1.5 size-3.5" />
            Apply Filter
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setTimeframe("This Month");
              setStatusInput("all");
              setAppliedStatus("all");
            }}
            className="h-9 rounded-lg border-[#E2E8F0] bg-white px-4 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards with Right Circular Icons */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 flex items-center justify-between shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              TOTAL IN RANGE
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#0F172A] tabular-nums">
              {filtered.length}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#475569]">
            <FolderOpen className="size-4" />
          </div>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 flex items-center justify-between shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              SUBMITTED / REVIEW
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#2563EB] tabular-nums">
              {submittedOrReview}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Clock className="size-4" />
          </div>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 flex items-center justify-between shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              VERIFIED / READY
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#0891B2] tabular-nums">
              {verifiedReady}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#ECFEFF] text-[#0891B2]">
            <CheckCircle2 className="size-4" />
          </div>
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 flex items-center justify-between shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              APPROVED ENROLLED
            </p>
            <p className="mt-1.5 text-2xl font-bold text-[#16A34A] tabular-nums">
              {approvedEnrolled}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
            <GraduationCap className="size-4" />
          </div>
        </div>
      </section>

      {/* 2 Breakdown Panels */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 space-y-3 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <h2 className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <Building2 className="size-3.5 text-[#2563EB]" />
            Applications by University
          </h2>
          {byUniversity.length === 0 ? (
            <p className="text-xs text-[#475569]">
              No application data for this period.
            </p>
          ) : (
            <div className="divide-y divide-[#F1F5F9] text-xs">
              {byUniversity.map(([name, count]) => (
                <div
                  key={name}
                  className="flex items-center justify-between py-2"
                >
                  <span className="font-medium text-[#0F172A]">{name}</span>
                  <span className="font-mono font-semibold text-[#2563EB]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#CBD5E1] bg-white p-5 space-y-3 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <h2 className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <GraduationCap className="size-3.5 text-[#0891B2]" />
            Applications by Degree Level
          </h2>
          {byDegreeLevel.length === 0 ? (
            <p className="text-xs text-[#475569]">
              No application data for this period.
            </p>
          ) : (
            <div className="divide-y divide-[#F1F5F9] text-xs">
              {byDegreeLevel.map(([lvl, count]) => (
                <div key={lvl} className="flex items-center justify-between py-2">
                  <span className="font-medium text-[#0F172A]">{lvl}</span>
                  <span className="font-mono font-semibold text-[#0891B2]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Applications Log Table */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h2 className="text-xs font-bold text-[#0F172A]">
            Applications Log (Showing up to 100)
          </h2>
          <span className="text-[11px] text-[#475569]">
            Total: {filtered.length} record{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-[#475569]">
                <th className="px-4 py-3">App Ref</th>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Program / Level</th>
                <th className="px-4 py-3">University</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-xs text-[#475569]"
                  >
                    No applications found matching the selected report filters.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 100).map((app) => (
                  <tr key={app.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1D4ED8]">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {app.programName} · {app.studyLevel}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {app.universityName}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">
                      {formatDateShort(app.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href="/vendor/applications"
                        className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
