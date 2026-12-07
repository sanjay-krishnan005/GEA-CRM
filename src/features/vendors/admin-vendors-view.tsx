"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { DataTable, type CrmColumnDef } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";
import type { VendorAccount } from "@/types/crm";

export function AdminVendorsView() {
  const columns: CrmColumnDef<VendorAccount>[] = [
    {
      accessorKey: "vendorCode",
      header: "Vendor Code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-[#171717]">
          {row.original.vendorCode}
        </span>
      ),
    },
    {
      accessorKey: "companyName",
      header: "Organization",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.companyName}
          </p>
          <p className="text-[11px] text-[#777777]">
            {row.original.industrySector} · {row.original.registrationNumber}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "primaryContactName",
      header: "Primary Contact",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium text-[#171717]">
            {row.original.primaryContactName}
          </p>
          <p className="text-[11px] text-[#777777]">
            {row.original.primaryContactEmail}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "applicationsCount",
      header: "Applications",
      cell: ({ row }) => (
        <span className="text-xs font-medium tabular-nums">
          {row.original.applicationsCount} apps · {row.original.subVendorCount}{" "}
          sub-vendors
        </span>
      ),
    },
    {
      accessorKey: "accountStatus",
      header: "Account Status",
      cell: ({ row }) => (
        <NeutralToneBadge
          label={row.original.accountStatus}
          tone={
            row.original.accountStatus === "Active"
              ? "success"
              : row.original.accountStatus === "Pending Onboarding"
                ? "warning"
                : "danger"
          }
        />
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777]">
          {formatDateShort(row.original.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors Directory"
        description="Provision vendor accounts, manage initial credential issuance, and monitor B2B onboarding status."
        actions={
          <Button
            render={<Link href="/admin/vendors/new" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-3.5" />
            Add Vendor
          </Button>
        }
      />

      <DataTable
        title="Registered Vendor Accounts"
        data={MOCK_VENDORS}
        columns={columns}
        searchPlaceholder="Search company, code, or email..."
      />
    </div>
  );
}
