"use client";

import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Plus,
  UserPlus,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { ApplicationTypeIcon } from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import { ApplicationStatusBadge } from "@/components/common/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { getAdminApplicationColumns } from "@/components/tables/application-columns";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function AdminDashboardView() {
  const totalVendors = MOCK_VENDORS.length;
  const totalApplications = MOCK_APPLICATIONS.length;
  const waitingVerificationCount = MOCK_APPLICATIONS.filter(
    (app) => app.status === "Submitted" || app.status === "Under Review"
  ).length;
  const approvedCount = MOCK_APPLICATIONS.filter(
    (app) => app.status === "Approved"
  ).length;

  const activeItems = MOCK_APPLICATIONS.filter(
    (app) => app.status === "Submitted" || app.status === "Awaiting Clarification"
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Good morning, Admin"
        actions={
          <>
            <Button
              variant="outline"
              render={<Link href="/admin/applications" />}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
            >
              View Applications
            </Button>
            <Button
              variant="outline"
              render={<Link href="/admin/assignments" />}
              className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
            >
              <UserPlus className="mr-1.5 size-3.5" />
              Assign Verification
            </Button>
            <Button
              render={<Link href="/admin/vendors/new" />}
              className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Vendor
            </Button>
          </>
        }
      />

      <section className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard
          title="Total Vendors"
          value={totalVendors}
          subtitle="Active partners"
          icon={Building2}
          tone="neutral"
        />
        <StatCard
          title="Total Applications"
          value={totalApplications}
          subtitle="All records"
          icon={FileCheck2}
          tone="info"
        />
        <StatCard
          title="Waiting for Verification"
          value={waitingVerificationCount}
          subtitle="In review queue"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          subtitle="Completed"
          icon={CheckCircle2}
          tone="success"
        />
      </section>

      {activeItems.length > 0 && (
        <section className="crm-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#171717]">Pending Tasks</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {activeItems.slice(0, 4).map((app) => (
              <div
                key={app.applicationId}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] px-4 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <ApplicationTypeIcon type={app.applicationType} />
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="truncate text-xs font-medium text-[#171717]">
                    {app.vendorCompanyName} · {formatDateShort(app.updatedAt)}
                  </p>
                </div>
                <RecordDetailSheet
                  application={app}
                  role="master_admin"
                  triggerLabel="Open"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <DataTable
          title="Recent Applications"
          data={MOCK_APPLICATIONS}
          columns={getAdminApplicationColumns()}
          searchPlaceholder="Search ID or vendor..."
          filterTabs={[
            { label: "All", value: "all" },
            { label: "Submitted", value: "Submitted" },
            { label: "Under Review", value: "Under Review" },
            { label: "Action Required", value: "Awaiting Clarification" },
            { label: "Approved", value: "Approved" },
          ]}
          getRowFilterValue={(row) => row.status}
        />
      </section>
    </div>
  );
}
