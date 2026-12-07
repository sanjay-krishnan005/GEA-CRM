"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileEdit,
  FileText,
  Plus,
  Send,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import {
  getNextRequiredAction,
  StatusProgressionBar,
} from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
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
    <div className="space-y-6">
      <PageHeader
        title="Welcome back"
        description="Track your company applications, check what needs your attention, or start a new 5-step application."
        actions={
          <Button
            render={<Link href="/vendor/applications/new" />}
            className="h-10 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <Plus className="mr-1.5 size-4" />
            Create New Application
          </Button>
        }
      />

      {/* 1. What is my current status? */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Draft Applications"
          value={draftCount}
          subtitle="Saved and ready to continue"
          icon={FileEdit}
          tone="neutral"
        />
        <StatCard
          title="Submitted Applications"
          value={submittedCount}
          subtitle="Waiting to start review"
          icon={Send}
          tone="info"
        />
        <StatCard
          title="Under Review"
          value={underReviewCount}
          subtitle="Currently being checked"
          icon={Clock}
          tone="info"
        />
        <StatCard
          title="Action Required"
          value={actionRequiredApps.length}
          subtitle="Needs your answer or update"
          icon={AlertTriangle}
          tone="warning"
        />
      </section>

      {/* 2. What do I need to do next? */}
      {(actionRequiredApps.length > 0 || draftApps.length > 0) && (
        <section className="crm-card rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#171717]">
            What You Need to Do Next
          </h2>
          <p className="mt-0.5 text-xs text-[#777777]">
            Complete these items first to keep your applications moving forward.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {actionRequiredApps.map((app) => (
              <div
                key={app.applicationId}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#F5DFAF] bg-[#FFF0D6]/50 p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="text-xs font-semibold text-[#171717]">
                    {app.title}
                  </p>
                  <p className="text-xs text-[#6E490D]">
                    {app.clarificationNote}
                  </p>
                </div>
                <Button
                  size="sm"
                  render={<Link href="/vendor/documents" />}
                  className="h-9 w-fit rounded-xl bg-[#171717] text-xs text-white"
                >
                  Update & Upload File
                  <ArrowRight className="ml-1.5 size-3.5" />
                </Button>
              </div>
            ))}

            {draftApps.map((app) => (
              <div
                key={app.applicationId}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="text-xs font-semibold text-[#171717]">
                    {app.title}
                  </p>
                  <p className="text-xs text-[#777777]">
                    Your draft is saved. Continue the guided steps whenever you are ready.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  render={<Link href="/vendor/applications/new" />}
                  className="h-9 w-fit rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
                >
                  Continue Draft
                  <ArrowRight className="ml-1.5 size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Clear Application Tracking List */}
      <section className="crm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              Application Tracking
            </h2>
            <p className="text-xs text-[#777777]">
              Follow every application from Draft through Submitted, Under Review, and Decision.
            </p>
          </div>
          <Link
            href="/vendor/applications"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
          >
            <FileText className="size-3.5" />
            View all applications
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {vendorApps.map((app) => (
            <div
              key={app.applicationId}
              className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 space-y-3"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#171717]">
                    {app.title}
                  </p>
                </div>
                <div className="text-xs text-[#777777] sm:text-right">
                  <p>
                    Application date:{" "}
                    <span className="font-medium text-[#171717]">
                      {formatDateShort(app.submittedAt ?? app.updatedAt)}
                    </span>
                  </p>
                  <p>
                    Last updated:{" "}
                    <span className="font-medium text-[#171717]">
                      {formatDateShort(app.updatedAt)}
                    </span>
                  </p>
                </div>
              </div>

              <StatusProgressionBar status={app.status} />

              <div className="flex flex-col gap-2 border-t border-[#E8E8E6]/80 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#555553]">
                  <span className="font-semibold text-[#171717]">Next step: </span>
                  {getNextRequiredAction(app.status, "vendor")}
                </p>
                <span className="text-[11px] text-[#777777]">
                  {app.assignedSubVendorName
                    ? `Helper assigned: ${app.assignedSubVendorName}`
                    : "Handled directly by your team"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
