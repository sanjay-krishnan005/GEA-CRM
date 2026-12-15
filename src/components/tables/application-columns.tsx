"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
        <span className="font-mono text-xs font-semibold text-[#1F1F1F] whitespace-nowrap">
          {row.original.applicationId}
        </span>
      ),
    },
    {
      accessorKey: "title",
      header: "Vendor & Application",
      cell: ({ row }) => (
        <div className="max-w-[260px]">
          <p className="truncate text-xs font-semibold text-[#1F1F1F]">
            {row.original.vendorCompanyName}
          </p>
          <p className="truncate text-[11px] text-[#5F6368]">
            {row.original.title}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "assignedReviewerName",
      header: "Reviewer",
      cell: ({ row }) => (
        <span className="text-xs text-[#5F6368] whitespace-nowrap">
          {row.original.assignedReviewerName ?? "Unassigned"}
        </span>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#5F6368] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <ApplicationStatusBadge status={row.original.status} />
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
        <span className="font-mono text-xs font-semibold text-[#1F1F1F] whitespace-nowrap">
          {row.original.applicationId}
        </span>
      ),
    },
    {
      accessorKey: "title",
      header: "Application",
      cell: ({ row }) => (
        <div className="max-w-[300px]">
          <p className="truncate text-xs font-semibold text-[#1F1F1F]">
            {row.original.title}
          </p>
          <p className="truncate text-[11px] text-[#5F6368]">
            {row.original.applicationType} · v{row.original.currentVersion}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#5F6368] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <ApplicationStatusBadge status={row.original.status} />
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
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-mono text-xs font-semibold text-[#1F1F1F]">
            {row.original.applicationId}
          </span>
          <NeutralToneBadge label={row.original.anonymizedRef} tone="neutral" />
        </div>
      ),
    },
    {
      accessorKey: "applicationScope",
      header: "Case Summary",
      cell: ({ row }) => (
        <div className="max-w-[180px] xl:max-w-[260px]">
          <p className="truncate text-xs font-semibold text-[#1F1F1F]">
            {row.original.applicationScope}
          </p>
          <p className="truncate text-[11px] text-[#5F6368]">
            {row.original.applicationType} · v{row.original.currentVersion}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-[#5F6368] whitespace-nowrap">
          {formatDateShort(row.original.updatedAt)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <ApplicationStatusBadge status={row.original.status} />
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
                  ? "h-8 rounded-full bg-[#1A73E8] px-3.5 text-xs font-medium text-white hover:bg-[#1765CC]"
                  : "h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4]"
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
