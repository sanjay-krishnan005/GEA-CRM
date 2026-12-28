"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, FileText } from "lucide-react";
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Offers &amp; Admission
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Conditional and Unconditional offer letters issued to admitted students.
          </p>
        </div>

        <Link
          href="/university/enrolment"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#9A5B13] px-3.5 text-sm font-medium text-white hover:bg-[#7C470D] shrink-0 self-start sm:self-center"
        >
          Go to Enrolment
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Award className="size-4 text-[#B45309]" />
            Issued Offer Letters ({offeredApps.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Application ID</th>
                <th className="px-4 py-3.5">Student &amp; Program</th>
                <th className="px-4 py-3.5">Offer Type</th>
                <th className="px-4 py-3.5">Conditions</th>
                <th className="px-4 py-3.5 text-right">Offer Letter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {offeredApps.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-[#475569]"
                  >
                    No offers released yet. Open Application Review to issue an Offer Letter.
                  </td>
                </tr>
              ) : (
                offeredApps.map((app) => (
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
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          app.offerStatus === "Unconditional Offer"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEF3C7] text-[#92400E]"
                        )}
                      >
                        {app.offerStatus ?? "Offer Released"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#334155]">
                      {app.offerConditions ||
                        app.universityNotes ||
                        "Standard admission terms"}
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewApp(app)}
                        className="h-8 rounded-lg border-[#FCD34D] bg-[#FFFBEB] px-3 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                      >
                        <FileText className="mr-1.5 size-3.5" />
                        View Offer PDF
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
        <DialogContent className="sm:max-w-xl rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          {previewApp && (
            <>
              <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-4 pr-12">
                <DialogTitle className="text-sm font-bold text-[#0F172A]">
                  {previewApp.offerLetterName || `${previewApp.appRef}_Offer.pdf`}
                </DialogTitle>
                <p className="text-xs text-[#475569]">
                  {previewApp.firstName} {previewApp.lastName} ·{" "}
                  {previewApp.offerStatus}
                </p>
              </div>
              <div className="p-5 bg-[#F1F5F9]">
                {previewApp.offerLetterUrl &&
                /\.(png|jpe?g|webp|gif)$/i.test(
                  previewApp.offerLetterName || ""
                ) ? (
                  <div className="flex max-h-[65vh] justify-center overflow-auto rounded-xl border border-[#E5E7EB] bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewApp.offerLetterUrl}
                      alt={previewApp.offerLetterName || "Offer Letter"}
                      className="max-h-[58vh] w-auto object-contain"
                    />
                  </div>
                ) : previewApp.offerLetterUrl ? (
                  <iframe
                    title="Offer Letter Preview"
                    src={previewApp.offerLetterUrl}
                    className="h-[58vh] w-full rounded-xl border border-[#E5E7EB] bg-white"
                  />
                ) : (
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center space-y-2">
                    <Award className="mx-auto size-10 text-[#B45309]" />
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
