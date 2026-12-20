"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, FileText, Plus, Search } from "lucide-react";
import type {
  StudentApplicationRecord,
  StudentAppStatus,
} from "@/features/vendor-portal/mock-vendor-data";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STATUS_BADGE_CLASS: Record<StudentAppStatus, string> = {
  "Pending Verification": "bg-[#EFF6FF] text-[#1D4ED8]",
  "Resubmit Requested": "bg-[#FEF3C7] text-[#B45309]",
  "Verified by GEA-SK": "bg-[#DCFCE7] text-[#15803D]",
  "Approved Offers": "bg-[#DCFCE7] text-[#166534]",
  Rejected: "bg-[#FEE2E2] text-[#B91C1C]",
  Draft: "bg-[#F3F4F6] text-[#4B5563]",
};

export function VendorApplicationsPortal() {
  const { applications } = useVendorPortal();
  const [selectedCard, setSelectedCard] = useState<string>("all");
  const [searchInput, setSearchInput] = useState("");
  const [statusSelect, setStatusSelect] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("all");

  const statusCards = useMemo(() => {
    const countOf = (st: StudentAppStatus) =>
      applications.filter((a) => a.status === st).length;

    return [
      {
        label: "TOTAL APPLICATIONS",
        value: applications.length,
        filter: "all",
        valueColor: "text-[#0F172A]",
      },
      {
        label: "PENDING VERIFICATION",
        value: countOf("Pending Verification"),
        filter: "Pending Verification",
        valueColor: "text-[#2563EB]",
      },
      {
        label: "RESUBMIT REQUESTED",
        value: countOf("Resubmit Requested"),
        filter: "Resubmit Requested",
        valueColor: "text-[#D97706]",
      },
      {
        label: "VERIFIED BY GEA-SK",
        value: countOf("Verified by GEA-SK"),
        filter: "Verified by GEA-SK",
        valueColor: "text-[#16A34A]",
      },
      {
        label: "APPROVED OFFERS",
        value: countOf("Approved Offers"),
        filter: "Approved Offers",
        valueColor: "text-[#16A34A]",
      },
      {
        label: "REJECTED",
        value: countOf("Rejected"),
        filter: "Rejected",
        valueColor: "text-[#DC2626]",
      },
      {
        label: "DRAFTS",
        value: countOf("Draft"),
        filter: "Draft",
        valueColor: "text-[#475569]",
      },
    ];
  }, [applications]);

  const filteredApps = useMemo(() => {
    const activeStatus =
      selectedCard !== "all" ? selectedCard : appliedStatus;
    const q = appliedSearch.trim().toLowerCase();

    const list = applications.filter((a) => {
      if (activeStatus !== "all" && a.status !== activeStatus) return false;
      if (
        q &&
        !`${a.firstName} ${a.lastName}`.toLowerCase().includes(q) &&
        !a.passportNumber.toLowerCase().includes(q) &&
        !a.appRef.toLowerCase().includes(q) &&
        !a.universityName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "oldest") {
      return [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      );
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [applications, selectedCard, appliedStatus, appliedSearch, sortBy]);

  function handleApplyFilter(e: React.FormEvent) {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setAppliedStatus(statusSelect);
    setSelectedCard(statusSelect);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">My Applications</h1>
          <p className="text-xs text-[#64748B]">
            Track, submit, and manage your students&apos; university applications and admission offers.
          </p>
        </div>
        <Link
          href="/vendor/applications/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="size-3.5" />
          New Student Application
        </Link>
      </div>

      {/* 7 Status Cards Row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {statusCards.map((card) => {
          const isSelected = selectedCard === card.filter;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => {
                setSelectedCard(card.filter);
                setStatusSelect(card.filter);
                setAppliedStatus(card.filter);
              }}
              className={cn(
                "rounded-xl bg-white p-4 text-left transition-all cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.03)]",
                isSelected
                  ? "border-2 border-[#2563EB] bg-[#EFF6FF]/40"
                  : "border border-[#E2E8F0] hover:border-[#94A3B8]"
              )}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] leading-tight">
                {card.label}
              </p>
              <p className={cn("mt-2 text-2xl font-bold tabular-nums", card.valueColor)}>
                {card.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Filter Bar */}
      <form
        onSubmit={handleApplyFilter}
        className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] grid grid-cols-1 gap-3 md:grid-cols-12 items-end"
      >
        <div className="md:col-span-5 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            SEARCH
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setAppliedSearch(e.target.value);
              }}
              placeholder="Student name, passport, app #..."
              className="h-9 rounded-lg border-[#E2E8F0] bg-[#F8FAFC] pl-8 text-xs focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="md:col-span-3 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            STATUS
          </label>
          <select
            aria-label="Filter status"
            value={statusSelect}
            onChange={(e) => setStatusSelect(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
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

        <div className="md:col-span-3 space-y-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
            SORT BY
          </label>
          <select
            aria-label="Sort applications"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#0F172A]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Student Name A-Z</option>
          </select>
        </div>

        <div className="md:col-span-1">
          <Button
            type="submit"
            className="h-9 w-full rounded-lg bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            Filter
          </Button>
        </div>
      </form>

      {/* Applications Table / Empty State */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="border-b border-[#E2E8F0] px-5 py-3">
          <p className="text-xs font-semibold text-[#0F172A]">
            {filteredApps.length} Application{filteredApps.length === 1 ? "" : "s"} Found
          </p>
        </div>

        {filteredApps.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 py-14 text-center px-4">
            <FileText className="size-8 text-[#CBD5E1]" strokeWidth={1.5} />
            <p className="text-sm font-semibold text-[#0F172A]">
              No student applications found
            </p>
            <p className="text-xs text-[#64748B]">
              Submit a new student dossier or adjust your filter parameters.
            </p>
            <Link
              href="/vendor/applications/new"
              className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Plus className="size-3.5" />
              Submit New Application
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <th className="px-4 py-3">App Ref</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Passport</th>
                  <th className="px-4 py-3">University &amp; Program</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{app.studentEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#334155] whitespace-nowrap">
                      {app.passportNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{app.universityName}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {app.studyLevel} · {app.programName}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#64748B] whitespace-nowrap">
                      {formatDateShort(app.updatedAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          STATUS_BADGE_CLASS[app.status]
                        )}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <StudentDossierSheet application={app} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StudentDossierSheet({
  application,
}: {
  application: StudentApplicationRecord;
}) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 rounded-lg border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] hover:text-[#2563EB] cursor-pointer"
          />
        }
      >
        <Eye className="mr-1.5 size-3.5" />
        View
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[54vw] lg:w-[50vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
          <div className="flex items-center gap-2 pr-8">
            <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
              {application.appRef}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                STATUS_BADGE_CLASS[application.status]
              )}
            >
              {application.status}
            </span>
          </div>
          <SheetTitle className="mt-1 text-base font-bold text-[#0F172A]">
            {application.firstName} {application.lastName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#64748B]">
            {application.universityName} · {application.programName} ({application.targetIntake})
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 text-xs">
          <section className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              1. Personal Details
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div>
                <p className="text-[11px] text-[#64748B]">Full Name</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.firstName} {application.lastName}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Passport Number</p>
                <p className="font-mono font-semibold text-[#0F172A]">
                  {application.passportNumber}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Date of Birth &amp; Gender</p>
                <p className="font-medium text-[#0F172A]">
                  {application.dateOfBirth || "—"} · {application.gender}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Nationality</p>
                <p className="font-medium text-[#0F172A]">
                  {application.nationality}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Email</p>
                <p className="font-medium text-[#0F172A]">{application.studentEmail}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Contact</p>
                <p className="font-medium text-[#0F172A]">
                  {application.primaryContactNo}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[11px] text-[#64748B]">Permanent Address</p>
                <p className="font-medium text-[#0F172A]">
                  {application.permanentAddress || "—"}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              2. Academic Background
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div>
                <p className="text-[11px] text-[#64748B]">Qualification</p>
                <p className="font-semibold text-[#0F172A]">
                  {application.highestQualification}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Institution</p>
                <p className="font-medium text-[#0F172A]">
                  {application.institutionName}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Major / Passing Year</p>
                <p className="font-medium text-[#0F172A]">
                  {application.fieldMajor} ({application.yearOfPassing})
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#64748B]">Marks / English</p>
                <p className="font-medium text-[#0F172A]">
                  {application.marksScore}
                  {application.englishTestScore
                    ? ` · ${application.englishTestScore}`
                    : ""}
                </p>
              </div>
              {application.ieltsDetails && (
                <div className="sm:col-span-2 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/60 p-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#1E3A8A]">
                      IELTS ({application.ieltsDetails.testVariant}) — Overall{" "}
                      {application.ieltsDetails.overallBand}
                    </span>
                    {application.ieltsDetails.trfNumber && (
                      <span className="font-mono text-[11px] text-[#1D4ED8]">
                        TRF: {application.ieltsDetails.trfNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#334155]">
                    L: {application.ieltsDetails.listening || "—"} · R:{" "}
                    {application.ieltsDetails.reading || "—"} · W:{" "}
                    {application.ieltsDetails.writing || "—"} · S:{" "}
                    {application.ieltsDetails.speaking || "—"}
                    {application.ieltsDetails.testDate
                      ? ` · Date: ${application.ieltsDetails.testDate}`
                      : ""}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              3. Documents ({application.documents.length})
            </h3>
            <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
              {application.documents.map((doc) => (
                <div
                  key={`${doc.slotKey}-${doc.fileName}`}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                    <p className="font-mono text-[11px] text-[#64748B]">
                      {doc.fileName} · {doc.sizeLabel}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-medium text-[#166534]">
                    Uploaded
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
