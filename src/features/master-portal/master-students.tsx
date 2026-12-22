"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Mail, Phone, Search, Users } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Input } from "@/components/ui/input";
import { formatDateShort } from "@/lib/utils/format";

export function MasterStudentsPortal() {
  const { applications } = useCrmStore();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter(
      (a) =>
        !q ||
        `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
        a.appRef.toLowerCase().includes(q) ||
        a.passportNumber.toLowerCase().includes(q) ||
        a.vendorName.toLowerCase().includes(q) ||
        a.universityName.toLowerCase().includes(q)
    );
  }, [applications, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="inline-flex items-center gap-2 text-xl font-bold text-[#0F172A]">
            <Users className="size-5 text-[#6D28D9]" />
            Students Directory
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            All registered student records, passport numbers, partner sources, and applied universities.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#64748B]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student, passport, ID..."
            className="h-10 rounded-xl pl-9 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <p className="text-sm font-semibold text-[#0F172A]">
            All Students ({filteredStudents.length})
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3.5">Student ID</th>
                <th className="px-5 py-3.5">Student &amp; Contact</th>
                <th className="px-5 py-3.5">Passport &amp; Country</th>
                <th className="px-5 py-3.5">Partner</th>
                <th className="px-5 py-3.5">University &amp; Course</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Drive &amp; Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredStudents.map((st) => (
                <tr key={st.id} className="hover:bg-[#F5F3FF]/35">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#5B21B6] whitespace-nowrap">
                    {st.appRef}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {st.firstName} {st.lastName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3" />
                        {st.studentEmail}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" />
                        {st.primaryContactNo}
                      </span>
                    </p>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <p className="font-mono text-xs font-semibold text-[#0F172A]">
                      {st.passportNumber}
                    </p>
                    <p className="text-xs text-[#475569]">{st.nationality}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F172A]">{st.vendorName}</p>
                    <p className="font-mono text-xs text-[#5B21B6]">
                      {st.partnerCode}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#0F172A]">
                      {st.universityName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {st.programName} ({st.targetIntake})
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                    {formatDateShort(st.updatedAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                    <a
                      href={st.referenceLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-3 text-xs font-semibold text-[#5B21B6] hover:bg-[#EDE9FE]"
                    >
                      Drive
                      <ExternalLink className="size-3" />
                    </a>
                    <Link
                      href="/admin/applications"
                      className="inline-flex h-8 items-center rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
