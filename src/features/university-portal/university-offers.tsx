"use client";

import React, { useState } from "react";
import { Award, FileText } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CrmStudentApplication } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";

export function UniversityOffersPortal() {
  const { applications } = useCrmStore();
  const [previewApp, setPreviewApp] = useState<CrmStudentApplication | null>(
    null
  );

  const offeredApps = applications.filter(
    (a) =>
      a.offerStatus === "Conditional Offer" ||
      a.offerStatus === "Unconditional Offer" ||
      a.status === "Approved Offers"
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Offers and Admission
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Track Conditional and Unconditional offer letters issued to admitted students.
        </p>
      </div>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Award className="size-4 text-[#16A34A]" />
            Issued Offer Letters ({offeredApps.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Student App ID</th>
                <th className="px-4 py-3.5">Student &amp; Program</th>
                <th className="px-4 py-3.5">Offer Type</th>
                <th className="px-4 py-3.5">Conditions / Notes</th>
                <th className="px-4 py-3.5 text-right">Offer Letter PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {offeredApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No offers issued yet. Open Application Review to issue a Conditional or Unconditional Offer.
                  </td>
                </tr>
              ) : (
                offeredApps.map((app) => (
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
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          app.offerStatus === "Unconditional Offer"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEF3C7] text-[#92400E]"
                        )}
                      >
                        {app.offerStatus ?? "Offer Issued"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#334155]">
                      {app.offerConditions ||
                        app.universityNotes ||
                        "Standard admission terms"}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewApp(app)}
                        className="h-8 rounded-lg border-[#FCD34D] bg-[#FFFBEB] px-3 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                      >
                        <FileText className="mr-1.5 size-3.5" />
                        {app.offerLetterName || `${app.appRef}_Offer.pdf`}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={Boolean(previewApp)}
        onOpenChange={(open) => {
          if (!open) setPreviewApp(null);
        }}
      >
        <DialogContent className="sm:max-w-xl rounded-2xl border border-[#CBD5E1] bg-white p-0 overflow-hidden shadow-2xl">
          {previewApp && (
            <>
              <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-4 pr-12">
                <DialogTitle className="text-sm font-bold text-[#0F172A]">
                  {previewApp.offerLetterName || `${previewApp.appRef}_Offer.pdf`}
                </DialogTitle>
                <p className="text-xs text-[#475569]">
                  {previewApp.firstName} {previewApp.lastName} · {previewApp.offerStatus}
                </p>
              </div>
              <div className="p-5 bg-[#E2E8F0]">
                {previewApp.offerLetterUrl ? (
                  <iframe
                    title="Offer Letter Preview"
                    src={previewApp.offerLetterUrl}
                    className="h-[58vh] w-full rounded-xl border border-[#CBD5E1] bg-white"
                  />
                ) : (
                  <div className="rounded-xl border border-[#CBD5E1] bg-white p-8 text-center space-y-2">
                    <Award className="mx-auto size-10 text-[#16A34A]" />
                    <p className="text-sm font-bold text-[#0F172A]">
                      Official {previewApp.offerStatus} — {previewApp.appRef}
                    </p>
                    <p className="text-xs text-[#334155]">
                      Student: {previewApp.firstName} {previewApp.lastName} ·{" "}
                      {previewApp.programName} ({previewApp.targetIntake})
                    </p>
                    {previewApp.offerConditions && (
                      <p className="text-xs text-[#475569]">
                        Conditions: {previewApp.offerConditions}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
