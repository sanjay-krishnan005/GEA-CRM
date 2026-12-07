"use client";

import { Clock, ShieldCheck } from "lucide-react";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";

export function AdminVerificationTeamView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="C Verification Team"
        description="Manage independent reviewers operating inside blinded workspaces without access to vendor identities."
        badgeText="Independent Reviewers"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {MOCK_REVIEWERS.map((rev) => (
          <div key={rev.id} className="crm-card rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-[#171717] text-xs font-semibold text-white">
                  {rev.reviewerCode}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#171717]">
                    {rev.fullName}
                  </p>
                  <p className="text-xs text-[#777777]">{rev.email}</p>
                </div>
              </div>
              <NeutralToneBadge label={rev.status} tone="success" />
            </div>

            <p className="text-xs text-[#555553]">{rev.specialization}</p>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F7F7F5] p-3 text-center">
              <div>
                <p className="text-sm font-semibold text-[#171717] tabular-nums">
                  {rev.activeAssignments}
                </p>
                <p className="text-[10px] text-[#777777]">Active</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#171717] tabular-nums">
                  {rev.completedReviews}
                </p>
                <p className="text-[10px] text-[#777777]">Completed</p>
              </div>
              <div>
                <p className="inline-flex items-center gap-0.5 text-sm font-semibold text-[#171717] tabular-nums">
                  <Clock className="size-3 text-[#777777]" />
                  {rev.avgTurnaroundHours}h
                </p>
                <p className="text-[10px] text-[#777777]">Avg SLA</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#315FB8]">
              <ShieldCheck className="size-3.5" />
              Blinded against vendor PII
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
