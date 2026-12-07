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
    <div className="space-y-6">
      <PageHeader
        title="All Applications"
        description="View every vendor application, stable GEA ID, revision history, payment standing, and assigned C Verification reviewer."
        badgeText="Master Admin"
      />
      <DataTable
        title="Vendor Applications Registry"
        data={MOCK_APPLICATIONS}
        columns={getAdminApplicationColumns()}
        searchPlaceholder="Search GEA ID, vendor, or title..."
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
    <div className="space-y-6">
      <PageHeader
        title="My Applications"
        description="Complete applications independently or track delegated sub-vendor progress across versioned revisions."
        confidentialityNote="Assigned verification reviewers remain strictly confidential"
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
        title="Organization Applications"
        data={vendorApps}
        columns={getVendorApplicationColumns()}
        searchPlaceholder="Search GEA ID or application scope..."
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
    <div className="space-y-6">
      <PageHeader
        title="Assigned Applications"
        description="Applications delegated to you by Nordic Precision Logistics. Other vendor organizations are strictly inaccessible."
        badgeText="Sub-vendor Scope"
      />
      <DataTable
        title="Assigned Work Packages"
        data={assignedApps}
        columns={getSubVendorApplicationColumns()}
        searchPlaceholder="Search GEA ID or title..."
      />
    </div>
  );
}
