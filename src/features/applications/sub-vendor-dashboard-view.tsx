"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  MessageSquareWarning,
  Plus,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import {
  ApplicationTypeIcon,
  StatusProgressionBar,
} from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import { ApplicationStatusBadge } from "@/components/common/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function SubVendorDashboardView() {
  const assignedApps = MOCK_APPLICATIONS.filter(
    (app) => app.assignedSubVendorId === "sub-01"
  );
  const draftCount = assignedApps.filter((a) => a.status === "Draft").length;
  const underReviewCount = assignedApps.filter(
    (a) => a.status === "Under Review" || a.status === "Submitted"
  ).length;
  const submittedTasksCount = assignedApps.filter(
    (a) => a.status !== "Draft"
  ).length;
  const correctionsCount = assignedApps.filter(
    (a) => a.status === "Awaiting Clarification"
  ).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Workspace"
        actions={
          <Button
            render={<Link href="/sub-vendor/applications/new" />}
            className="h-9 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-4" />
            Create New Application
          </Button>
        }
      />

      <section className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard
          title="My Applications"
          value={assignedApps.length}
          subtitle={`${draftCount} draft`}
          icon={ClipboardList}
          tone="neutral"
        />
        <StatCard
          title="Under Review"
          value={underReviewCount}
          subtitle="In verification"
          icon={Clock}
          tone="info"
        />
        <StatCard
          title="Submitted"
          value={submittedTasksCount}
          subtitle="Sent"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Action Required"
          value={correctionsCount}
          subtitle="Needs update"
          icon={MessageSquareWarning}
          tone="warning"
        />
      </section>

      <section className="crm-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#171717]">
            My Assigned Work
          </h2>
          <Link
            href="/sub-vendor/assigned-applications"
            className="text-xs font-medium text-[#777777] hover:text-[#171717]"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-[#E8E8E6]/70">
          {assignedApps.map((app) => {
            const needsFix = app.status === "Awaiting Clarification";
            return (
              <div
                key={app.applicationId}
                className="flex flex-col gap-3 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <ApplicationTypeIcon type={app.applicationType} />
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <span className="text-[11px] text-[#777777]">
                      {formatDateShort(app.updatedAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-[#171717]">
                    {app.title}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="space-y-1.5">
                    <ApplicationStatusBadge status={app.status} />
                    <StatusProgressionBar status={app.status} />
                  </div>
                  <RecordDetailSheet
                    application={app}
                    role="sub_vendor"
                    triggerLabel="Open"
                  />
                  {needsFix && (
                    <Button
                      size="sm"
                      render={<Link href="/sub-vendor/corrections" />}
                      className="h-8 rounded-xl bg-[#171717] px-3 text-xs text-white"
                    >
                      Fix
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
