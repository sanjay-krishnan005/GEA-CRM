"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { paginateItems, TablePagination } from "@/components/common/table-pagination";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/utils/format";

const TARGET_BADGE: Record<string, string> = {
  Application: "bg-[#EDE9FE] text-[#5B21B6]",
  Document: "bg-[#CCFBF1] text-[#0F766E]",
  Invoice: "bg-[#FEF3C7] text-[#92400E]",
  Commission: "bg-[#DCFCE7] text-[#166534]",
  Partner: "bg-[#F1F5F9] text-[#334155]",
  MasterData: "bg-[#F5F3FF] text-[#6D28D9]",
};

export function AdminAuditLogsView() {
  const { auditLogs } = useCrmStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditLogs.filter(
      (log) =>
        !q ||
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.targetRef.toLowerCase().includes(q) ||
        log.summary.toLowerCase().includes(q)
    );
  }, [auditLogs, searchQuery]);

  const { slice: pagedLogs, safePage } = paginateItems(
    filteredLogs,
    page,
    pageSize
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Audit Trail
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Activity log of changes across applications, documents, invoices, commissions, and master data.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6B7280]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search person, action, or ID..."
            className="h-9 rounded-lg border-[#E5E7EB] bg-white pl-9 text-sm"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
          <p className="text-sm font-semibold text-[#111827]">
            Audit Events ({filteredLogs.length})
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-medium text-[#6B7280]">
                <th className="px-5 py-3">When</th>
                <th className="px-5 py-3">Person</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Area</th>
                <th className="px-5 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {pagedLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-[#475569]"
                  >
                    No audit events match your search.
                  </td>
                </tr>
              ) : (
                pagedLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F5F3FF]/35">
                  <td className="px-5 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                    {formatDateTime(entry.timestamp)}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <p className="font-semibold text-[#0F172A]">
                      {entry.actorName}
                    </p>
                    <p className="text-xs text-[#475569]">{entry.actorRole}</p>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                    {entry.action}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#5B21B6] whitespace-nowrap">
                    {entry.targetRef}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TARGET_BADGE[entry.targetType] ?? "bg-[#F1F5F9] text-[#334155]"}`}
                    >
                      {entry.targetType}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#334155]">
                    {entry.summary}
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          totalItems={filteredLogs.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
}
