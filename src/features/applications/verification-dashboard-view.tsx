"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSearch,
  MessageSquareMore,
} from "lucide-react";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import {
  ApplicationTypeIcon,
  StatusProgressionBar,
} from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function VerificationDashboardView() {
  const anonymizedCases = getAssignedAnonymizedCases();

  const waitingForReview = anonymizedCases.filter(
    (c) => c.status === "Submitted" || c.status === "Under Review"
  );
  const inProgressCount = anonymizedCases.filter(
    (c) => c.status === "Under Review"
  ).length;
  const completedCount = anonymizedCases.filter(
    (c) => c.status === "Approved" || c.status === "Rejected"
  ).length;
  const clarificationCount = anonymizedCases.filter(
    (c) => c.status === "Awaiting Clarification"
  ).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Verification Workspace"
        confidentialityNote="Vendor identities hidden"
        actions={
          <Button
            render={<Link href="/verification/pending-reviews" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <FileSearch className="mr-1.5 size-3.5" />
            Applications to Review
          </Button>
        }
      />

      <section className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <StatCard
          title="Waiting for Review"
          value={waitingForReview.length}
          subtitle="Ready"
          icon={Clock}
          tone="info"
        />
        <StatCard
          title="In Progress"
          value={inProgressCount}
          subtitle="Active"
          icon={FileSearch}
          tone="neutral"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          subtitle="Decided"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Clarification Required"
          value={clarificationCount}
          subtitle="Waiting reply"
          icon={MessageSquareMore}
          tone="warning"
        />
      </section>

      <section className="crm-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#171717]">
            Applications to Review
          </h2>
          <Link
            href="/verification/pending-reviews"
            className="text-xs font-medium text-[#777777] hover:text-[#171717]"
          >
            Open queue
          </Link>
        </div>

        <div className="divide-y divide-[#E8E8E6]/70">
          {anonymizedCases.map((item) => {
            const isActionable =
              item.status === "Under Review" || item.status === "Submitted";

            return (
              <div
                key={item.applicationId}
                className="flex flex-col gap-3 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ApplicationTypeIcon type={item.applicationType} />
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {item.applicationId}
                    </span>
                    <NeutralToneBadge label={item.anonymizedRef} />
                    <span className="text-[11px] text-[#777777]">
                      {formatDateShort(item.updatedAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-[#171717]">
                    {item.applicationScope}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="space-y-1.5">
                    <ApplicationStatusBadge status={item.status} />
                    <StatusProgressionBar status={item.status} />
                  </div>
                  <Button
                    size="sm"
                    variant={isActionable ? "default" : "outline"}
                    render={
                      <Link
                        href={`/verification/pending-reviews?case=${item.applicationId}`}
                      />
                    }
                    className={
                      isActionable
                        ? "h-8 rounded-xl bg-[#171717] px-3.5 text-xs font-medium text-white"
                        : "h-8 rounded-xl border-[#E8E8E6] bg-white px-3 text-xs font-medium"
                    }
                  >
                    {isActionable ? "Start Review" : "View"}
                    {isActionable && <ArrowRight className="ml-1 size-3.5" />}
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
