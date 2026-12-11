"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ApplicationTypeIcon,
  StatusProgressionBar,
} from "@/components/common/application-tracker";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import type { CrmColumnDef } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";
import type { AnonymizedVerificationCase, VendorApplication } from "@/types/crm";

export function getAdminApplicationColumns(): CrmColumnDef<VendorApplication>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ApplicationTypeIcon type={row.original.applicationType} />
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "title",
      header: "Record",
      cell: ({ row }) => (
        <div className="max-w-[240px]">
          <p className="truncate text-xs font-semibold text-[#171717]">
            {row.original.vendorCompanyName}
          </p>
          <p className="truncate text-[11px] text-[#777777]">
            {row.original.title}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="space-y-1.5">
          <ApplicationStatusBadge status={row.original.status} />
          <StatusProgressionBar status={row.original.status} />
        </div>
      ),
    },
    {
      id: "action",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <RecordDetailSheet
            application={row.original}
            role="master_admin"
            triggerLabel="Open"
          />
        </div>
      ),
    },
  ];
}

export function getVendorApplicationColumns(): CrmColumnDef<VendorApplication>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ApplicationTypeIcon type={row.original.applicationType} />
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "title",
      header: "Application",
      cell: ({ row }) => (
        <p className="max-w-[260px] truncate text-xs font-semibold text-[#171717]">
          {row.original.title}
        </p>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="space-y-1.5">
          <ApplicationStatusBadge status={row.original.status} />
          <StatusProgressionBar status={row.original.status} />
        </div>
      ),
    },
    {
      id: "action",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <RecordDetailSheet
            application={row.original}
            role="vendor"
            triggerLabel="Open"
          />
        </div>
      ),
    },
  ];
}

export function getSubVendorApplicationColumns(): CrmColumnDef<VendorApplication>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ApplicationTypeIcon type={row.original.applicationType} />
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "title",
      header: "Task",
      cell: ({ row }) => (
        <p className="max-w-[260px] truncate text-xs font-semibold text-[#171717]">
          {row.original.title}
        </p>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="space-y-1.5">
          <ApplicationStatusBadge status={row.original.status} />
          <StatusProgressionBar status={row.original.status} />
        </div>
      ),
    },
    {
      id: "action",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <RecordDetailSheet
            application={row.original}
            role="sub_vendor"
            triggerLabel="Open"
          />
        </div>
      ),
    },
  ];
}

/**
 * Confidential columns for C Verification.
 * Zero vendor identity or contact details.
 */
export function getVerificationCaseColumns(): CrmColumnDef<AnonymizedVerificationCase>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "Case ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ApplicationTypeIcon type={row.original.applicationType} />
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
          <NeutralToneBadge label={row.original.anonymizedRef} tone="neutral" />
        </div>
      ),
    },
    {
      accessorKey: "applicationScope",
      header: "Summary",
      cell: ({ row }) => (
        <p className="max-w-[260px] truncate text-xs font-medium text-[#171717]">
          {row.original.applicationScope}
        </p>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="space-y-1.5">
          <ApplicationStatusBadge status={row.original.status} />
          <StatusProgressionBar status={row.original.status} />
        </div>
      ),
    },
    {
      id: "action",
      header: "",
      cell: ({ row }) => {
        const canReview =
          row.original.status === "Under Review" ||
          row.original.status === "Submitted";
        return (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant={canReview ? "default" : "outline"}
              render={
                <Link
                  href={`/verification/pending-reviews?case=${row.original.applicationId}`}
                />
              }
              className={
                canReview
                  ? "h-8 rounded-xl bg-[#171717] px-3 text-xs font-medium text-white"
                  : "h-8 rounded-xl border-[#E8E8E6] bg-white px-3 text-xs font-medium"
              }
            >
              {canReview ? "Start Review" : "View"}
              {canReview && <ArrowRight className="ml-1 size-3.5" />}
            </Button>
          </div>
        );
      },
    },
  ];
}
