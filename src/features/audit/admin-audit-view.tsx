"use client";

import { MOCK_AUDIT_LOGS } from "@/features/audit/mock-audit";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { DataTable, type CrmColumnDef } from "@/components/tables/data-table";
import { formatDateTime } from "@/lib/utils/format";
import type { AuditLogEntry } from "@/types/crm";

export function AdminAuditLogsView() {
  const columns: CrmColumnDef<AuditLogEntry>[] = [
    {
      accessorKey: "timestamp",
      header: "Timestamp",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateTime(row.original.timestamp)}
        </span>
      ),
    },
    {
      accessorKey: "actorName",
      header: "Actor",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.actorName}
          </p>
          <p className="text-[11px] text-[#777777]">{row.original.actorRole}</p>
        </div>
      ),
    },
    {
      accessorKey: "action",
      header: "Action",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.action}
          </p>
          <p className="text-[11px] text-[#777777]">{row.original.details}</p>
        </div>
      ),
    },
    {
      accessorKey: "targetId",
      header: "Target",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-[#171717]">
          {row.original.targetId}
        </span>
      ),
    },
    {
      accessorKey: "confidentialityTag",
      header: "Classification",
      cell: ({ row }) => (
        <NeutralToneBadge
          label={row.original.confidentialityTag ?? "Standard"}
          tone={
            row.original.confidentialityTag === "Redacted"
              ? "info"
              : row.original.confidentialityTag === "Restricted"
                ? "warning"
                : "neutral"
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit History"
        description="Complete chronological trail of credential provisioning, document redactions, assignments, and verification decisions."
        badgeText="Immutable Trail"
      />

      <DataTable
        title="System & Compliance Audit Log"
        data={MOCK_AUDIT_LOGS}
        columns={columns}
        searchPlaceholder="Search actor, action, or GEA ID..."
      />
    </div>
  );
}
