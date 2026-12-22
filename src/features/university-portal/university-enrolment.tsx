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
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Students Enrolment
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Confirm student enrolment once tuition/registration fees clear — automatically triggering the Commission Statement stage.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <GraduationCap className="size-4 text-[#B45309]" />
            Admitted &amp; Enrolled Students ({admittedOrEnrolled.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Student App ID</th>
                <th className="px-4 py-3.5">Student &amp; Program</th>
                <th className="px-4 py-3.5">Offer Type</th>
                <th className="px-4 py-3.5">Enrolment Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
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
                  <tr key={app.id} className="hover:bg-[#FFFBEB]/40">
                    <td className="px-4 py-3.5 font-mono font-bold text-[#92400E] whitespace-nowrap">
                      {app.appRef}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0F172A]">
                        {app.firstName} {app.lastName}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {app.programName} · {app.targetIntake}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#78350F]">
                        {app.offerStatus ?? "Offer Issued"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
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
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {app.enrolledAt ? (
                        <span className="text-xs font-semibold text-[#166534]">
                          Commission Statement Triggered
                        </span>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            confirmStudentEnrolment(app.id);
                            setNotice(
                              `Confirmed enrolment for ${app.firstName} ${app.lastName} (${app.appRef}). Workflow advanced to "Commission Statement".`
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
