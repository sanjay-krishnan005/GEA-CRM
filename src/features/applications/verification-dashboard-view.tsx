"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSearch,
  Lock,
  MessageSquareMore,
} from "lucide-react";
import { getAssignedAnonymizedCases } from "@/features/verification/mock-verification";
import { getNextRequiredAction } from "@/components/common/application-tracker";
import { PageHeader } from "@/components/common/page-header";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function VerificationDashboardView() {
  // Confidential anonymized cases: zero vendor identity, zero contact details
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
    <div className="space-y-6">
      <PageHeader
        title="Verification Workspace"
        description="Review assigned applications one step at a time and record your verification decision."
        confidentialityNote="Confidential Review Mode — Vendor names and contact details are hidden"
        actions={
          <Button
            render={<Link href="/verification/pending-reviews" />}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B]"
          >
            <FileSearch className="mr-1.5 size-3.5" />
            Open Review Queue
          </Button>
        }
      />

      {/* 1. What is my current status? */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Waiting for Review"
          value={waitingForReview.length}
          subtitle="Ready for you to start"
          icon={Clock}
          tone="info"
        />
        <StatCard
          title="In Progress"
          value={inProgressCount}
          subtitle="Currently under review"
          icon={FileSearch}
          tone="neutral"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          subtitle="Approved or rejected"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Clarification Required"
          value={clarificationCount}
          subtitle="Waiting on applicant update"
          icon={MessageSquareMore}
          tone="warning"
        />
      </section>

      {/* 2 & 3. Main Section: Applications to Review with prominent Start Review */}
      <section className="crm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              Applications to Review
            </h2>
            <p className="text-xs text-[#777777]">
              Select an assigned application below to begin the 5-step verification checklist.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6EEFF] px-3 py-1 text-[11px] font-medium text-[#315FB8]">
            <Lock className="size-3" />
            Anonymized Records Only
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {anonymizedCases.map((item) => {
            const isActionable =
              item.status === "Under Review" || item.status === "Submitted";

            return (
              <div
                key={item.applicationId}
                className="flex flex-col gap-4 rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {item.applicationId}
                    </span>
                    <NeutralToneBadge label={item.anonymizedRef} tone="neutral" />
                    <ApplicationStatusBadge status={item.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#171717]">
                    {item.applicationScope}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#777777]">
                    <span>
                      Application date:{" "}
                      <strong className="font-medium text-[#171717]">
                        {formatDateShort(item.submittedAt ?? item.updatedAt)}
                      </strong>
                    </span>
                    <span>
                      Last updated:{" "}
                      <strong className="font-medium text-[#171717]">
                        {formatDateShort(item.updatedAt)}
                      </strong>
                    </span>
                    <span>
                      {item.redactedDocsCount}/{item.requiredDocsCount} documents ready
                    </span>
                  </div>
                  <p className="text-xs text-[#555553]">
                    <span className="font-semibold text-[#171717]">Next step: </span>
                    {getNextRequiredAction(item.status, "c_verification")}
                  </p>
                </div>

                <div className="shrink-0">
                  {isActionable ? (
                    <Button
                      render={
                        <Link
                          href={`/verification/pending-reviews?case=${item.applicationId}`}
                        />
                      }
                      className="h-10 rounded-xl bg-[#171717] px-4 text-xs font-medium text-white hover:bg-[#2B2B2B]"
                    >
                      Start Review
                      <ArrowRight className="ml-1.5 size-3.5" />
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      render={
                        <Link
                          href={`/verification/pending-reviews?case=${item.applicationId}`}
                        />
                      }
                      className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs font-medium"
                    >
                      View Details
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
