"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Plus,
  UserPlus,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { PageHeader } from "@/components/common/page-header";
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

  const unassignedApplications = MOCK_APPLICATIONS.filter(
    (app) => !app.assignedReviewerId && app.status !== "Draft"
  );
  const pendingVendors = MOCK_VENDORS.filter(
    (v) => v.accountStatus === "Pending Onboarding"
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning, Admin"
        description="See what needs attention today: add vendors, review incoming applications, and assign verification reviewers."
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

      {/* 1. What is my current status? */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vendors"
          value={totalVendors}
          subtitle={`${pendingVendors.length} waiting to finish setup`}
          icon={Building2}
          tone="neutral"
        />
        <StatCard
          title="Total Applications"
          value={totalApplications}
          subtitle="All vendor submissions"
          icon={FileCheck2}
          tone="info"
        />
        <StatCard
          title="Waiting for Verification"
          value={waitingVerificationCount}
          subtitle={`${unassignedApplications.length} need a reviewer assigned`}
          icon={Clock}
          tone="warning"
        />
        <StatCard
          title="Approved"
          value={approvedCount}
          subtitle="Completed and approved"
          icon={CheckCircle2}
          tone="success"
        />
      </section>

      {/* 2. What do I need to do? / What should I do next? */}
      <section className="crm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              Pending Tasks
            </h2>
            <p className="text-xs text-[#777777]">
              Items waiting for your action so applications keep moving smoothly.
            </p>
          </div>
          <Link
            href="/admin/assignments"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
          >
            Go to assignment queue
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {unassignedApplications.map((app) => (
            <div
              key={app.applicationId}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#F5DFAF] bg-[#FFF0D6]/40 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#171717]">
                    {app.applicationId}
                  </span>
                  <ApplicationStatusBadge status={app.status} />
                </div>
                <p className="text-xs font-semibold text-[#171717]">
                  {app.vendorCompanyName} — {app.title}
                </p>
                <p className="text-[11px] text-[#777777]">
                  Submitted {formatDateShort(app.submittedAt)} · Needs a reviewer assigned
                </p>
              </div>
              <Button
                size="sm"
                render={<Link href={`/admin/assignments?app=${app.applicationId}`} />}
                className="h-9 shrink-0 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
              >
                Assign Verification
              </Button>
            </div>
          ))}

          {pendingVendors.map((vendor) => (
            <div
              key={vendor.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                  New Vendor Setup
                </span>
                <p className="text-xs font-semibold text-[#171717]">
                  {vendor.companyName}
                </p>
                <p className="text-[11px] text-[#777777]">
                  Contact: {vendor.primaryContactName} · Added {formatDateShort(vendor.createdAt)}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                render={<Link href="/admin/vendors" />}
                className="h-9 shrink-0 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
              >
                View Vendor
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Simple Recent Applications Table */}
      <section>
        <DataTable
          title="Recent Applications"
          subtitle="Clear status and next step for every vendor application"
          data={MOCK_APPLICATIONS}
          columns={getAdminApplicationColumns()}
          searchPlaceholder="Search application ID or vendor..."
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
