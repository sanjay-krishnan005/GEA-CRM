"use client";

import React, { useState } from "react";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function UniversityEnrolmentPortal() {
  const { applications, confirmStudentEnrolment } = useCrmStore();
  const [notice, setNotice] = useState<string | null>(null);

  const admittedOrEnrolled = applications.filter(
    (a) =>
      a.offerStatus === "Conditional Offer" ||
      a.offerStatus === "Unconditional Offer" ||
      a.status === "Approved Offers" ||
      Boolean(a.enrolledAt)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
          Student Enrolment
        </h1>
        <p className="mt-0.5 text-sm text-[#6B7280]">
          Confirm enrolment once tuition deposit and registration conditions are complete.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <GraduationCap className="size-4 text-[#B45309]" />
            Admitted &amp; Enrolled Students ({admittedOrEnrolled.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Application ID</th>
                <th className="px-4 py-3.5">Student &amp; Program</th>
                <th className="px-4 py-3.5">Offer Type</th>
                <th className="px-4 py-3.5">Enrolment Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {admittedOrEnrolled.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No admitted students ready for enrolment confirmation yet.
                  </td>
                </tr>
              ) : (
                admittedOrEnrolled.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FFFBEB]/50">
                    <td className="px-4 py-4 font-mono text-xs font-bold text-[#92400E] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.programName} · {app.targetIntake}
                      </p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
                        {app.offerStatus ?? "Offer Released"}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {app.enrolledAt ? (
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                          Enrolled ({formatDateShort(app.enrolledAt)})
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                          Awaiting Enrolment
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      {app.enrolledAt ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534]">
                          <CheckCircle2 className="size-3.5" />
                          Confirmed &amp; Enrolled
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            confirmStudentEnrolment(app.id);
                            setNotice(
                              `Confirmed enrolment for ${app.firstName} ${app.lastName} (${app.appRef}).`
                            );
                          }}
                          className="h-8 rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                        >
                          Confirm Enrolment
                        </Button>
                      )}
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
