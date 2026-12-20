"use client";

import React from "react";
import {
  Building,
  CheckCircle2,
  ExternalLink,
  FileSignature,
  Percent,
  Wallet,
} from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { formatDateShort } from "@/lib/utils/format";
import { cn } from "cn";

const STAGE_BADGE: Record<string, string> = {
  "Offer Received": "bg-[#EFF6FF] text-[#1D4ED8]",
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-[#0F172A]">
              Commission Management
            </h1>
            <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1D4ED8]">
              {activePartner.partnerCode}
            </span>
          </div>
          <p className="text-xs text-[#475569]">
            Your Master-configured Bank Details, Signed Agreement, Payout Rate Sheet, and Commission Statements.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 shadow-2xs">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#475569] block">
              TOTAL PIPELINE COMMISSION
            </span>
            <span className="font-bold text-[#0F172A] tabular-nums">
              ₹{totalEarned.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 shadow-2xs">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#475569] block">
              SETTLED
            </span>
            <span className="font-bold text-[#16A34A] tabular-nums">
              ₹{settledTotal.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      {/* Partner Bank Details + Agreement (Master -> Vendor Console) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#BFDBFE]/80 bg-gradient-to-br from-white to-[#EFF6FF]/40 p-5 space-y-3.5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Building className="size-4 text-[#2563EB]" />
              Registered Bank Details
            </h2>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
              Active Payout Account
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-[13px]">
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

        <div className="rounded-2xl border border-[#DDD6FE]/80 bg-gradient-to-br from-white to-[#F5F3FF]/50 p-5 space-y-3.5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <FileSignature className="size-4 text-[#6D28D9]" />
              Partner Agreement
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
              <CheckCircle2 className="size-3" />
              {activePartner.agreement.status}
            </span>
          </div>
          <div className="space-y-3 text-[13px]">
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
                <p className="truncate font-mono text-xs text-[#6D28D9]">
                  {activePartner.agreement.fileName}
                </p>
              </div>
            </div>
            <a
              href={activePartner.agreement.referenceLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3.5 text-xs font-semibold text-white hover:bg-[#5B21B6]"
            >
              Open Agreement in Google Drive
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Master-Configured Payout Rate Sheet */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <Percent className="size-4 text-[#2563EB]" />
            Approved Partner Payout Sheet
          </h2>
          <span className="text-[11px] text-[#475569]">
            Configured by Super Admin for {activePartner.partnerCode}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                <th className="px-4 py-3">Level / Program Category</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Payout Rate / Amount</th>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Settlement Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {activePartner.payoutSheet.map((rule) => (
                <tr key={rule.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-semibold text-[#0F172A]">
                    {rule.levelOrProgram}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                      {rule.commissionType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#16A34A]">
                    {rule.amountOrRate}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#475569]">
                    {rule.currency}
                  </td>
                  <td className="px-4 py-3 text-[#475569]">
                    {rule.notes || "Standard settlement schedule"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Commission Statements (Workflow Stages 4 -> 6) */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <Wallet className="size-4 text-[#2563EB]" />
            Commission Statements &amp; Settlement Tracker ({commissions.length})
          </h2>
          <span className="text-[11px] text-[#475569]">
            Offer Received → Statement → Review &amp; Settlement
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                <th className="px-4 py-3">Statement #</th>
                <th className="px-4 py-3">Student App ID</th>
                <th className="px-4 py-3">Student &amp; University</th>
                <th className="px-4 py-3">Tuition Fee</th>
                <th className="px-4 py-3">Expected Commission</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {commissions.map((com) => (
                <tr key={com.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                    {com.statementNumber}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#1D4ED8] whitespace-nowrap">
                    {com.appRef}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0F172A]">
                      {com.studentName}
                    </p>
                    <p className="text-[11px] text-[#475569]">
                      {com.universityName}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#475569] whitespace-nowrap">
                    {com.currency} {com.tuitionFee.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#16A34A] whitespace-nowrap">
                    {com.currency} {com.commissionAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-[#475569] whitespace-nowrap">
                    {formatDateShort(com.updatedAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium",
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
