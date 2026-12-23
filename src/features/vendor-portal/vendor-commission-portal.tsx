"use client";

import React from "react";
import {
  Building,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSignature,
  Percent,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STAGE_BADGE: Record<string, string> = {
  "Offer Received": "bg-[#E8F0FE] text-[#1967D2]",
  "Commission Statement": "bg-[#FEF3C7] text-[#92400E]",
  "Under Review": "bg-[#E0E7FF] text-[#4338CA]",
  Settled: "bg-[#DCFCE7] text-[#166534]",
};

export function VendorCommissionPortal() {
  const { activePartner, commissions } = useVendorPortal();

  const totalEarned = commissions.reduce((s, c) => s + c.commissionAmount, 0);
  const settledTotal = commissions
    .filter((c) => c.stage === "Settled")
    .reduce((s, c) => s + c.commissionAmount, 0);
  const pendingTotal = Math.max(0, totalEarned - settledTotal);

  function handleDownloadStatements() {
    const header = [
      "Statement #",
      "Student ID",
      "Student Name",
      "University",
      "Tuition Fee",
      "Your Commission",
      "Currency",
      "Stage",
      "Updated",
    ];
    const rows = commissions.map((c) => [
      c.statementNumber,
      c.appRef,
      c.studentName,
      c.universityName,
      String(c.tuitionFee),
      String(c.commissionAmount),
      c.currency,
      c.stage,
      formatDateShort(c.updatedAt),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activePartner.partnerCode}_Commission_Statements.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
              Commission &amp; Bank Details
            </h1>
            <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-xs font-medium text-[#374151]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Commission share, registered payout bank account, agreement, and statements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadStatements}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-[#1A73E8] px-3.5 text-sm font-medium text-white hover:bg-[#1557B0] cursor-pointer"
        >
          <Download className="size-4" />
          Download Statements
        </button>
      </div>

      {/* Grouped Commission Strip */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Commission Earned</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{totalEarned.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Pending Payout</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{pendingTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-[#6B7280]">Paid Out</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] tabular-nums">
              ₹{settledTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </section>

      {/* Bank Details + Agreement (Crisp White Cards) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <Building className="size-4 text-[#1A73E8]" />
              Registered Bank Account
            </h2>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
              Active
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Bank Name</p>
              <p className="font-semibold text-[#0F172A]">
                {activePartner.bankDetails.bankName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Account Holder</p>
              <p className="font-semibold text-[#0F172A]">
                {activePartner.bankDetails.accountHolder}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Account Number</p>
              <p className="font-mono font-semibold text-[#0F172A]">
                {activePartner.bankDetails.accountNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">IFSC / SWIFT</p>
              <p className="font-mono font-medium text-[#0F172A]">
                {activePartner.bankDetails.ifscSwift}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-[#64748B]">Branch</p>
              <p className="font-medium text-[#334155]">
                {activePartner.bankDetails.branch}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <FileSignature className="size-4 text-[#1A73E8]" />
                Partner Commission Agreement
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
                <CheckCircle2 className="size-3" />
                {activePartner.agreement.status}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#0F172A]">
              {activePartner.agreement.title}
            </p>
            <p className="text-xs text-[#475569]">
              Signed Date: {activePartner.agreement.signedDate} ·{" "}
              {activePartner.agreement.fileName}
            </p>

            {activePartner.payoutSheet.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {activePartner.payoutSheet.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-[#334155]">
                      {rule.levelOrProgram}
                    </span>
                    <span className="font-semibold text-[#1967D2]">
                      {rule.amountOrRate}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <a
            href={activePartner.agreement.referenceLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8] hover:underline"
          >
            Open Agreement Drive Folder
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </section>

      {/* Commission Statements Table */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <Percent className="size-4 text-[#1A73E8]" />
            Payout Statements ({commissions.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-4 py-3.5">Statement #</th>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">University</th>
                <th className="px-4 py-3.5">Tuition Fee</th>
                <th className="px-4 py-3.5">Your Share</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {commissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No commission statements generated yet.
                  </td>
                </tr>
              ) : (
                commissions.map((com) => (
                  <tr key={com.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-[#0F172A]">
                        {com.statementNumber}
                      </p>
                      <p className="font-mono text-xs text-[#1967D2]">
                        {com.appRef}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#0F172A]">
                      {com.studentName}
                    </td>
                    <td className="px-4 py-3.5 text-[#334155]">
                      {com.universityName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#475569]">
                      ₹{com.tuitionFee.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#166534]">
                      ₹{com.commissionAmount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          STAGE_BADGE[com.stage] ??
                            "bg-[#E2E8F0] text-[#334155]"
                        )}
                      >
                        {com.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      {formatDateShort(com.updatedAt)}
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
