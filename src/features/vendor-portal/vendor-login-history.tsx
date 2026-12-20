"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";

export function VendorLoginHistoryView() {
  const { loginHistory } = useVendorPortal();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A]">Login History</h1>
        <p className="text-xs text-[#64748B]">
          Recent sign-ins and IP audit activity for your Vendor account.
        </p>
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Time &amp; IP Address</th>
                <th className="px-5 py-3">Device / Browser</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {loginHistory.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-semibold text-[#0F172A]">
                    {entry.dateLabel}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#475569]">
                    {entry.timeAndIp}
                  </td>
                  <td className="px-5 py-3.5 text-[#475569]">{entry.device}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-medium text-[#166534]">
                      <ShieldCheck className="size-3" />
                      {entry.status}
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
