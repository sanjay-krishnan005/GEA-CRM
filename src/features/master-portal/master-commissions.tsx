"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Percent, Wallet } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CommissionStatementRecord } from "@/features/crm-store/crm-types";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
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
  const { commissions, partners, updateCommissionStage } = useCrmStore();
  const [partnerFilter, setPartnerFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (partnerFilter === "ALL") return commissions;
    return commissions.filter((c) => c.partnerId === partnerFilter);
  }, [commissions, partnerFilter]);

  const { slice: pagedCommissions, safePage } = paginateItems(
    filtered,
    page,
    pageSize
  );

  const grossTotal = filtered.reduce(
    (s, c) => s + (c.grossCommission || c.commissionAmount),
    0
  );
  const partnerPayableTotal = filtered.reduce(
    (s, c) => s + c.commissionAmount,
    0
  );
  const geaMarginTotal = filtered.reduce(
    (s, c) => s + (c.geaNetMargin || 0),
    0
  );
  const settledTotal = filtered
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
      `Commission ${com.statementNumber} updated to "${nextStage}" and synced to ${com.vendorName}.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">Commissions</h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            University gross commission, partner payout share, GEA margin, and settlements.
          </p>
        </div>

        <select
          aria-label="Filter commissions by partner"
          value={partnerFilter}
          onChange={(e) => setPartnerFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] self-start sm:self-center"
        >
          <option value="ALL">All Partners ({partners.length})</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.partnerCode})
            </option>
          ))}
        </select>
      </div>

      {/* Grouped Summary Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Gross Commission</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{grossTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Partner Payable</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{partnerPayableTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">GEA Net Margin</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{geaMarginTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Settled Payouts</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{settledTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Percent className="size-4 text-[#6D28D9]" />
            Commission Statements ({filtered.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Statement &amp; App ID</th>
                <th className="px-4 py-3.5">Partner &amp; Student</th>
                <th className="px-4 py-3.5">Gross Comm.</th>
                <th className="px-4 py-3.5">Partner Share</th>
                <th className="px-4 py-3.5">GEA Margin</th>
                <th className="px-4 py-3.5">Stage</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedCommissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No commission statements match this filter.
                  </td>
                </tr>
              ) : (
                pagedCommissions.map((com) => (
                <tr key={com.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-mono text-xs font-bold text-[#0F172A]">
                      {com.statementNumber}
                    </p>
                    <p className="font-mono text-xs font-semibold text-[#5B21B6]">
                      {com.appRef}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {formatDateShort(com.updatedAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {com.vendorName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {com.studentName} · {com.universityName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                    ₹
                    {(
                      com.grossCommission || com.commissionAmount
                    ).toLocaleString("en-IN")}
                    <p className="text-[11px] font-normal text-[#64748B]">
                      Tuition ₹{com.tuitionFee.toLocaleString("en-IN")}
                    </p>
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
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    {com.stage === "Offer Received" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          handleAdvance(com, "Commission Statement")
                        }
                        className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                      >
                        Prepare Statement
                      </Button>
                    )}
                    {com.stage === "Commission Statement" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAdvance(com, "Under Review")}
                        className="h-8 rounded-lg bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
                      >
                        Approve Payout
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
                        Mark Settled
                      </Button>
                    )}
                    {com.stage === "Settled" && (
                      <span className="font-mono text-xs font-semibold text-[#166534]">
                        {com.settlementRef ?? "Settled"}
                      </span>
                    )}
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalItems={filtered.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
}
