"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNextRequiredAction } from "@/components/common/application-tracker";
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
      header: "Application ID",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
          <p className="text-[11px] text-[#777777]">{row.original.title}</p>
        </div>
      ),
    },
    {
      accessorKey: "vendorCompanyName",
      header: "Vendor",
      cell: ({ row }) => (
        <span className="text-xs font-semibold text-[#171717]">
          {row.original.vendorCompanyName}
        </span>
      ),
    },
    {
      accessorKey: "submittedAt",
      header: "Application Date",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.submittedAt ?? row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Current Status",
      cell: ({ row }) => <ApplicationStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "nextAction",
      header: "Next Required Action",
      cell: ({ row }) => (
        <span className="text-xs text-[#555553]">
          {getNextRequiredAction(
            row.original.status,
            "master_admin",
            Boolean(row.original.assignedReviewerId)
          )}
        </span>
      ),
    },
  ];
}

export function getVendorApplicationColumns(): CrmColumnDef<VendorApplication>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "Application ID",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
          <p className="text-[11px] text-[#777777]">{row.original.title}</p>
        </div>
      ),
    },
    {
      accessorKey: "submittedAt",
      header: "Application Date",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.submittedAt ?? row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Current Status",
      cell: ({ row }) => <ApplicationStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "nextAction",
      header: "Next Required Action",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-[#171717]">
          {getNextRequiredAction(row.original.status, "vendor")}
        </span>
      ),
    },
  ];
}

export function getSubVendorApplicationColumns(): CrmColumnDef<VendorApplication>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "Application ID",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold text-[#171717]">
            {row.original.applicationId}
          </span>
          <p className="text-[11px] text-[#777777]">{row.original.title}</p>
        </div>
      ),
    },
    {
      accessorKey: "submittedAt",
      header: "Assigned Date",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.submittedAt ?? row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Current Status",
      cell: ({ row }) => <ApplicationStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "nextAction",
      header: "Next Required Action",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-[#171717]">
          {getNextRequiredAction(row.original.status, "sub_vendor")}
        </span>
      ),
    },
  ];
}

/**
 * Confidential columns for C Verification.
 * Never displays vendor identity or contact details.
 */
export function getVerificationCaseColumns(): CrmColumnDef<AnonymizedVerificationCase>[] {
  return [
    {
      accessorKey: "applicationId",
      header: "Application ID",
      cell: ({ row }) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-[#171717]">
              {row.original.applicationId}
            </span>
            <NeutralToneBadge label={row.original.anonymizedRef} tone="neutral" />
          </div>
          <p className="mt-0.5 text-[11px] text-[#777777]">
            {row.original.applicationScope}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "submittedAt",
      header: "Application Date",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.submittedAt ?? row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Current Status",
      cell: ({ row }) => <ApplicationStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "nextAction",
      header: "Next Required Action",
      cell: ({ row }) => {
        const canReview =
          row.original.status === "Under Review" ||
          row.original.status === "Submitted";
        return canReview ? (
          <Button
            size="sm"
            render={
              <Link
                href={`/verification/pending-reviews?case=${row.original.applicationId}`}
              />
            }
            className="h-8 rounded-xl bg-[#171717] px-3 text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            Start Review
            <ArrowRight className="ml-1.5 size-3.5" />
          </Button>
        ) : (
          <span className="text-xs text-[#777777]">
            {getNextRequiredAction(row.original.status, "c_verification")}
          </span>
        );
      },
    },
  ];
}
