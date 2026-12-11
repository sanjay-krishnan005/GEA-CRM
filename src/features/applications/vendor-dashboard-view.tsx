"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  FileEdit,
  Plus,
  Send,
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

export function VendorDashboardView() {
  const vendorApps = MOCK_APPLICATIONS.filter((app) => app.vendorId === "vnd-001");

  const draftCount = vendorApps.filter((a) => a.status === "Draft").length;
  const submittedCount = vendorApps.filter(
    (a) => a.status === "Submitted"
  ).length;
  const underReviewCount = vendorApps.filter(
    (a) => a.status === "Under Review"
  ).length;
  const actionRequiredApps = vendorApps.filter(
    (a) => a.status === "Awaiting Clarification"
  );
  const draftApps = vendorApps.filter((a) => a.status === "Draft");

  return (
    <div className="space-y-5">
      <PageHeader
        title="Welcome back"
        actions={
          <Button
            render={<Link href="/vendor/applications/new" />}
            className="h-9 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-4" />
            Create New Application
          </Button>
        }
      />

      <section className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard
          title="Draft Applications"
          value={draftCount}
          subtitle="Saved"
          icon={FileEdit}
          tone="neutral"
        />
        <StatCard
          title="Submitted Applications"
          value={submittedCount}
          subtitle="Queued"
          icon={Send}
          tone="info"
        />
        <StatCard
          title="Under Review"
          value={underReviewCount}
          subtitle="In review"
          icon={Clock}
          tone="info"
        />
        <StatCard
          title="Action Required"
          value={actionRequiredApps.length}
          subtitle="Needs update"
          icon={AlertTriangle}
          tone="warning"
        />
      </section>

      {(actionRequiredApps.length > 0 || draftApps.length > 0) && (
        <section className="crm-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#171717]">
            Needs Attention
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {actionRequiredApps.map((app) => (
              <div
                key={app.applicationId}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#F5DFAF] bg-[#FFF0D6]/50 px-4 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="truncate text-xs text-[#6E490D]">
                    {app.clarificationNote}
                  </p>
                </div>
                <RecordDetailSheet
                  application={app}
                  role="vendor"
                  triggerLabel="Update"
                />
              </div>
            ))}

            {draftApps.map((app) => (
              <div
                key={app.applicationId}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] px-4 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="truncate text-xs font-medium text-[#171717]">
                    {app.title}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  render={<Link href="/vendor/applications/new" />}
                  className="h-8 shrink-0 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
                >
                  Continue
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="crm-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#171717]">
            My Applications
          </h2>
          <Link
            href="/vendor/applications"
            className="text-xs font-medium text-[#777777] hover:text-[#171717]"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-[#E8E8E6]/70">
          {vendorApps.map((app) => (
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

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="space-y-1.5">
                  <ApplicationStatusBadge status={app.status} />
                  <StatusProgressionBar status={app.status} />
                </div>
                <RecordDetailSheet
                  application={app}
                  role="vendor"
                  triggerLabel="Open"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
