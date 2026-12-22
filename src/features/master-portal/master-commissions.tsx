"use client";

import React, { useState } from "react";
import { CheckCircle2, Percent, Wallet } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CommissionStatementRecord } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STAGE_BADGE: Record<string, string> = {
  "Offer Received": "bg-[#EDE9FE] text-[#4C1D95]",
  "Commission Statement": "bg-[#FEF3C7] text-[#92400E]",
  "Under Review": "bg-[#E0E7FF] text-[#3730A3]",
  Settled: "bg-[#DCFCE7] text-[#166534]",
};

export function MasterCommissionsPortal() {
  const { commissions, updateCommissionStage } = useCrmStore();
  const [notice, setNotice] = useState<string | null>(null);

  const grossTotal = commissions.reduce(
    (s, c) => s + (c.grossCommission || c.commissionAmount),
    0
  );
  const partnerPayableTotal = commissions.reduce(
    (s, c) => s + c.commissionAmount,
    0
  );
  const geaMarginTotal = commissions.reduce(
    (s, c) => s + (c.geaNetMargin || 0),
    0
  );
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
      `Commission ${com.statementNumber} moved to "${nextStage}" and synced to ${com.vendorName}.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
        <h1 className="text-xl font-bold text-[#0F172A]">Commission Engine</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Track full university commission, partner payable share, GEA net margin, and payouts.
        </p>
      </div>

      {/* 4 Super Admin Financial Split Figures */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Gross Commission</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#0F172A]">
            ₹{grossTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FDE68A] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Partner Payable</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#92400E]">
            ₹{partnerPayableTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">GEA Net Margin</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#5B21B6]">
            ₹{geaMarginTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#A7F3D0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Settled Payouts</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#166534]">
            ₹{settledTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </section>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Percent className="size-4 text-[#6D28D9]" />
            Commission Statements ({commissions.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Statement #</th>
                <th className="px-4 py-3.5">Partner &amp; Student</th>
                <th className="px-4 py-3.5">Tuition Fee</th>
                <th className="px-4 py-3.5">Gross Comm.</th>
                <th className="px-4 py-3.5">Partner Share</th>
                <th className="px-4 py-3.5">GEA Margin</th>
                <th className="px-4 py-3.5">Updated</th>
                <th className="px-4 py-3.5">Stage</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {commissions.map((com) => (
                <tr key={com.id} className="hover:bg-[#F5F3FF]/40">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-mono text-xs font-bold text-[#0F172A]">
                      {com.statementNumber}
                    </p>
                    <p className="font-mono text-xs font-semibold text-[#5B21B6]">
                      {com.appRef}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {com.vendorName} ({com.partnerCode})
                    </p>
                    <p className="text-xs text-[#475569]">
                      {com.studentName} · {com.universityName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#475569] whitespace-nowrap">
                    ₹{com.tuitionFee.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                    ₹{(com.grossCommission || com.commissionAmount).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-mono font-bold text-[#166534]">
                      ₹{com.commissionAmount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {com.partnerSharePercent ?? 75}% split
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-[#5B21B6] whitespace-nowrap">
                    ₹{(com.geaNetMargin ?? 0).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#475569] whitespace-nowrap">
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
                        className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                      >
                        Issue Statement
                      </Button>
                    )}
                    {com.stage === "Commission Statement" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAdvance(com, "Under Review")}
                        className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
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
