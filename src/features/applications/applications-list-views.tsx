"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { PageHeader } from "@/components/common/page-header";
import {
  getAdminApplicationColumns,
  getSubVendorApplicationColumns,
  getVendorApplicationColumns,
} from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";

export function AdminApplicationsListView() {
  return (
    <div className="space-y-5">
      <PageHeader title="Applications" />
      <DataTable
        title="All Applications"
        data={MOCK_APPLICATIONS}
        columns={getAdminApplicationColumns()}
        searchPlaceholder="Search ID or vendor..."
        filterTabs={[
          { label: "All", value: "all" },
          { label: "Draft", value: "Draft" },
          { label: "Submitted", value: "Submitted" },
          { label: "Under Review", value: "Under Review" },
          { label: "Action Required", value: "Awaiting Clarification" },
          { label: "Approved", value: "Approved" },
          { label: "Rejected", value: "Rejected" },
        ]}
        getRowFilterValue={(row) => row.status}
      />
    </div>
  );
}

export function VendorApplicationsListView() {
  const vendorApps = MOCK_APPLICATIONS.filter((a) => a.vendorId === "vnd-001");

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Applications"
        actions={
          <Button
            render={<Link href="/vendor/applications/new" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-3.5" />
            Create Application
          </Button>
        }
      />

      <DataTable
        title="Applications"
        data={vendorApps}
        columns={getVendorApplicationColumns()}
        searchPlaceholder="Search ID or title..."
        filterTabs={[
          { label: "All", value: "all" },
          { label: "Draft", value: "Draft" },
          { label: "Under Review", value: "Under Review" },
          { label: "Action Required", value: "Awaiting Clarification" },
          { label: "Approved", value: "Approved" },
        ]}
        getRowFilterValue={(row) => row.status}
      />
    </div>
  );
}

export function SubVendorApplicationsListView() {
  const assignedApps = MOCK_APPLICATIONS.filter(
    (app) => app.assignedSubVendorId === "sub-01"
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Applications"
        actions={
          <Button
            render={<Link href="/sub-vendor/applications/new" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-3.5" />
            Create Application
          </Button>
        }
      />
      <DataTable
        title="Applications"
        data={assignedApps}
        columns={getSubVendorApplicationColumns()}
        searchPlaceholder="Search ID or title..."
      />
    </div>
  );
}
