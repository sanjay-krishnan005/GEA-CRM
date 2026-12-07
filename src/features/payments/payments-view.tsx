"use client";

import { MOCK_PAYMENTS } from "@/features/audit/mock-audit";
import { PageHeader } from "@/components/common/page-header";
import { PaymentStatusBadge } from "@/components/common/status-badge";
import { DataTable, type CrmColumnDef } from "@/components/tables/data-table";
import { formatCurrencyUsd, formatDateShort } from "@/lib/utils/format";
import type { PaymentRecord, UserRole } from "@/types/crm";

export function PaymentsView({ role }: { role: UserRole }) {
  const rows =
    role === "vendor"
      ? MOCK_PAYMENTS.filter((p) => p.vendorId === "vnd-001")
      : MOCK_PAYMENTS;

  const columns: CrmColumnDef<PaymentRecord>[] = [
    {
      accessorKey: "referenceNumber",
      header: "Reference",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.referenceNumber}
          </span>
          <p className="font-mono text-[11px] text-[#777777]">
            {row.original.applicationId}
          </p>
        </div>
      ),
    },
    ...(role === "master_admin"
      ? [
          {
            accessorKey: "vendorCompanyName",
            header: "Vendor",
            cell: ({ row }) => (
              <span className="text-xs font-medium text-[#171717]">
                {row.original.vendorCompanyName}
              </span>
            ),
          } satisfies CrmColumnDef<PaymentRecord>,
        ]
      : []),
    {
      accessorKey: "paymentType",
      header: "Type & Method",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.paymentType}
          </p>
          <p className="text-[11px] text-[#777777]">{row.original.method}</p>
        </div>
      ),
    },
    {
      accessorKey: "amountUsd",
      header: "Amount",
      cell: ({ row }) => (
        <span className="text-xs font-semibold tabular-nums text-[#171717]">
          {formatCurrencyUsd(row.original.amountUsd)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "recordedAt",
      header: "Recorded",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777]">
          {formatDateShort(row.original.recordedAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Records"
        description="Track onboarding fees, compliance renewals, and B2B escrow records linked to GEA application IDs."
      />
      <DataTable
        title="Recorded Transactions"
        data={rows}
        columns={columns}
        searchPlaceholder="Search transaction or GEA ID..."
      />
    </div>
  );
}
