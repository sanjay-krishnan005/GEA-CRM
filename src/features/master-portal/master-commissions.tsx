"use client";

import React, { useState } from "react";
import { CheckCircle2, Percent, Wallet } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CommissionStatementRecord } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STAGE_BADGE: Record<string, string> = {
  "Offer Received": "bg-[#DBEAFE] text-[#1E3A8A]",
  "Commission Statement": "bg-[#FEF3C7] text-[#92400E]",
  "Under Review": "bg-[#E0E7FF] text-[#3730A3]",
  Settled: "bg-[#DCFCE7] text-[#166534]",
};

export function MasterCommissionsPortal() {
  const { commissions, updateCommissionStage } = useCrmStore();
  const [notice, setNotice] = useState<string | null>(null);

  const totalPipeline = commissions.reduce((s, c) => s + c.commissionAmount, 0);
  const settledTotal = commissions
    .filter((c) => c.stage === "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);

  function handleAdvance(
    com: CommissionStatementRecord,
    nextStage: CommissionStatementRecord["stage"]
  ) {
    const settlementRef =
      nextStage === "Settled" ? `SET-${com.statementNumber}` : undefined;
    updateCommissionStage(com.id, nextStage, settlementRef);
    setNotice(
      `Commission ${com.statementNumber} moved to "${nextStage}" (synced to ${com.vendorName} Console).`
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">
            Commission Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Manage Offer Received → Commission Statement → Review &amp; Settlement across all Partners and Universities.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2">
            <span className="block font-semibold text-[#475569]">
              Total Commission
            </span>
            <span className="font-mono text-base font-bold text-[#0F172A]">
              ₹{totalPipeline.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="rounded-xl border border-[#86EFAC] bg-[#ECFDF5] px-4 py-2">
            <span className="block font-semibold text-[#166534]">Settled</span>
            <span className="font-mono text-base font-bold text-[#166534]">
              ₹{settledTotal.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Percent className="size-4 text-[#2563EB]" />
            Commission Statements &amp; Settlements ({commissions.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Statement #</th>
                <th className="px-4 py-3.5">Student App ID</th>
                <th className="px-4 py-3.5">Partner / University</th>
                <th className="px-4 py-3.5">Commission</th>
                <th className="px-4 py-3.5">Updated</th>
                <th className="px-4 py-3.5">Stage</th>
                <th className="px-4 py-3.5 text-right">Workflow Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {commissions.map((com) => (
                <tr key={com.id} className="hover:bg-[#EFF6FF]/40">
                  <td className="px-4 py-3.5 font-mono font-bold text-[#0F172A] whitespace-nowrap">
                    {com.statementNumber}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                    {com.appRef}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {com.vendorName} ({com.partnerCode})
                    </p>
                    <p className="text-xs text-[#475569]">
                      {com.studentName} · {com.universityName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-[#166534] whitespace-nowrap">
                    ₹{com.commissionAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 text-[#475569] whitespace-nowrap">
                    {formatDateShort(com.updatedAt)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        STAGE_BADGE[com.stage] ?? "bg-[#E2E8F0] text-[#1E293B]"
                      )}
                    >
                      {com.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    {com.stage === "Offer Received" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          handleAdvance(com, "Commission Statement")
                        }
                        className="h-8 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        Issue Statement
                      </Button>
                    )}
                    {com.stage === "Commission Statement" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAdvance(com, "Under Review")}
                        className="h-8 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        Move to Review
                      </Button>
                    )}
                    {com.stage === "Under Review" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAdvance(com, "Settled")}
                        className="h-8 rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                      >
                        <Wallet className="mr-1 size-3.5" />
                        Settle Payout
                      </Button>
                    )}
                    {com.stage === "Settled" && (
                      <span className="font-mono text-xs font-semibold text-[#166534]">
                        {com.settlementRef ?? "Settled"}
                      </span>
                    )}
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
