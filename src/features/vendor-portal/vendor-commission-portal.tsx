"use client";

import React from "react";
import {
  Building,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSignature,
  Percent,
  Wallet,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STAGE_BADGE: Record<string, string> = {
  "Offer Received": "bg-[#E8F0FE] text-[#1967D2]",
  "Commission Statement": "bg-[#FEF3C7] text-[#B45309]",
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
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#0F172A]">Commission</h1>
            <span className="rounded-full border border-[#BFDBFE] bg-[#E8F0FE] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1967D2]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#475569]">
            View your commission earnings, payout bank account, agreement, and settlement statements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadStatements}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#1A73E8] px-4 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
        >
          <Download className="size-4" />
          Download Statements
        </button>
      </div>

      {/* 3 Simple Commission Figures (Partner Share Only) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#BFDBFE] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Commission Earned</p>
          <p className="mt-2 text-3xl font-bold text-[#1967D2] tabular-nums">
            ₹{totalEarned.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FDE68A] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Pending Payout</p>
          <p className="mt-2 text-3xl font-bold text-[#92400E] tabular-nums">
            ₹{pendingTotal.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#A7F3D0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-sm font-medium text-[#475569]">Settled</p>
          <p className="mt-2 text-3xl font-bold text-[#16A34A] tabular-nums">
            ₹{settledTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </section>

      {/* Bank Details + Agreement */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#BFDBFE] bg-gradient-to-br from-white to-[#E8F0FE]/45 p-5 space-y-3.5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
              <Building className="size-4 text-[#1A73E8]" />
              Registered Bank Details
            </h2>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
              Active
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-[#475569]">Bank Name</p>
              <p className="font-semibold text-[#0F172A]">
                {activePartner.bankDetails.bankName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">Account Holder</p>
              <p className="font-semibold text-[#0F172A]">
                {activePartner.bankDetails.accountHolder}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">Account Number</p>
              <p className="font-mono font-semibold text-[#0F172A]">
                {activePartner.bankDetails.accountNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">IFSC / SWIFT</p>
              <p className="font-mono font-medium text-[#0F172A]">
                {activePartner.bankDetails.ifscSwift}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-[#475569]">Branch</p>
              <p className="font-medium text-[#334155]">
                {activePartner.bankDetails.branch}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#BFDBFE] bg-gradient-to-br from-white to-[#E8F0FE]/45 p-5 space-y-3.5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
              <FileSignature className="size-4 text-[#1A73E8]" />
              Partner Agreement
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
              <CheckCircle2 className="size-3.5" />
              {activePartner.agreement.status}
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-[#475569]">Agreement Title</p>
              <p className="font-semibold text-[#0F172A]">
                {activePartner.agreement.title}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#475569]">Signed Date</p>
                <p className="font-medium text-[#0F172A]">
                  {activePartner.agreement.signedDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Document File</p>
                <p className="truncate font-mono text-xs text-[#1967D2]">
                  {activePartner.agreement.fileName}
                </p>
              </div>
            </div>
            <a
              href={activePartner.agreement.referenceLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1A73E8] px-4 text-xs font-semibold text-white hover:bg-[#1557B0]"
            >
              Open Agreement in Google Drive
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Payout Rate Sheet */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Percent className="size-4 text-[#1A73E8]" />
            Approved Payout Rates
          </h2>
          <span className="text-xs text-[#475569]">
            Configured for {activePartner.partnerCode}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3">Level or Program</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Payout Rate</th>
                <th className="px-5 py-3">Currency</th>
                <th className="px-5 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {activePartner.payoutSheet.map((rule) => (
                <tr key={rule.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-semibold text-[#0F172A]">
                    {rule.levelOrProgram}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-[#E8F0FE] px-2.5 py-0.5 text-xs font-medium text-[#1967D2]">
                      {rule.commissionType}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-[#16A34A]">
                    {rule.amountOrRate}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#475569]">
                    {rule.currency}
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">
                    {rule.notes || "Standard settlement schedule"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Commission Statements */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-base font-semibold text-[#0F172A]">
            <Wallet className="size-4 text-[#1A73E8]" />
            Commission Statements ({commissions.length})
          </h2>
          <span className="text-xs text-[#475569]">
            Offer Received → Statement → Settled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                <th className="px-5 py-3">Statement #</th>
                <th className="px-5 py-3">Student ID</th>
                <th className="px-5 py-3">Student &amp; University</th>
                <th className="px-5 py-3">Tuition Fee</th>
                <th className="px-5 py-3">Your Commission</th>
                <th className="px-5 py-3">Updated</th>
                <th className="px-5 py-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {commissions.map((com) => (
                <tr key={com.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                    {com.statementNumber}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1967D2] whitespace-nowrap">
                    {com.appRef}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {com.studentName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {com.universityName}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#475569] whitespace-nowrap">
                    {com.currency} {com.tuitionFee.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#16A34A] whitespace-nowrap">
                    {com.currency} {com.commissionAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                    {formatDateShort(com.updatedAt)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                        STAGE_BADGE[com.stage] ?? "bg-[#F1F5F9] text-[#475569]"
                      )}
                    >
                      {com.stage}
                    </span>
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
