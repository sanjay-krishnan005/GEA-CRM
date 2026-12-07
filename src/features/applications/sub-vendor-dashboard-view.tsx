"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileUp,
  MessageSquareWarning,
} from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_DOCUMENTS } from "@/features/documents/mock-documents";
import {
  getNextRequiredAction,
  StatusProgressionBar,
} from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
import { ApplicationStatusBadge } from "@/components/common/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function SubVendorDashboardView() {
  const assignedApps = MOCK_APPLICATIONS.filter(
    (app) => app.assignedSubVendorId === "sub-01"
  );
  const pendingDocumentsCount = MOCK_DOCUMENTS.filter(
    (doc) =>
      doc.vendorId === "vnd-001" &&
      doc.uploadedByRole === "sub_vendor" &&
      doc.reviewStatus !== "Verified"
  ).length;
  const submittedTasksCount = assignedApps.filter(
    (a) => a.status !== "Draft"
  ).length;
  const correctionsCount = assignedApps.filter(
    (a) => a.status === "Awaiting Clarification"
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Workspace"
        description="View your assigned tasks, see which documents are needed, and send updates back when requested."
        actions={
          <Button
            render={<Link href="/sub-vendor/documents" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <FileUp className="mr-1.5 size-3.5" />
            Upload Documents
          </Button>
        }
      />

      {/* 1. What is my current status? */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Tasks"
          value={assignedApps.length}
          subtitle="Tasks shared with your account"
          icon={ClipboardList}
          tone="neutral"
        />
        <StatCard
          title="Pending Documents"
          value={pendingDocumentsCount}
          subtitle="Files waiting to be updated"
          icon={FileUp}
          tone="info"
        />
        <StatCard
          title="Submitted Tasks"
          value={submittedTasksCount}
          subtitle="Sent for review"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Corrections Required"
          value={correctionsCount}
          subtitle="Needs your update right away"
          icon={MessageSquareWarning}
          tone="warning"
        />
      </section>

      {/* 2 & 3. Main Section: My Assigned Work */}
      <section className="crm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              My Assigned Work
            </h2>
            <p className="text-xs text-[#777777]">
              Work assigned by Nordic Precision Logistics. Focus on tasks marked Action Required first.
            </p>
          </div>
          <Link
            href="/sub-vendor/assigned-applications"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
          >
            View all tasks
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {assignedApps.map((app) => {
            const needsFix = app.status === "Awaiting Clarification";
            return (
              <div
                key={app.applicationId}
                className={`rounded-xl border p-4 space-y-3 ${
                  needsFix
                    ? "border-[#F5DFAF] bg-[#FFF0D6]/45"
                    : "border-[#E8E8E6] bg-[#FAFAF8]"
                }`}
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
                      Assigned date:{" "}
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

                {needsFix && app.clarificationNote && (
                  <p className="rounded-lg bg-white/80 px-3 py-2 text-xs text-[#6E490D]">
                    <span className="font-semibold">Requested update: </span>
                    {app.clarificationNote}
                  </p>
                )}

                <StatusProgressionBar status={app.status} />

                <div className="flex flex-col gap-2 border-t border-[#E8E8E6]/80 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#555553]">
                    <span className="font-semibold text-[#171717]">Next step: </span>
                    {getNextRequiredAction(app.status, "sub_vendor")}
                  </p>
                  <Button
                    size="sm"
                    variant={needsFix ? "default" : "outline"}
                    render={
                      <Link
                        href={
                          needsFix
                            ? "/sub-vendor/corrections"
                            : "/sub-vendor/documents"
                        }
                      />
                    }
                    className={
                      needsFix
                        ? "h-8 rounded-xl bg-[#171717] text-xs text-white"
                        : "h-8 rounded-xl border-[#E8E8E6] bg-white text-xs"
                    }
                  >
                    {needsFix ? "Fix & Upload Update" : "Open Documents"}
                    <ArrowRight className="ml-1.5 size-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
