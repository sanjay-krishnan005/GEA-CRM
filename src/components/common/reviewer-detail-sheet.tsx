"use client";

import React, { useState } from "react";
import { Mail, Send } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatDateShort } from "@/lib/utils/format";
import type { UserRole, VerificationReviewer } from "@/types/crm";

export function ReviewerDetailSheet({
  reviewer,
  role,
  trigger,
}: {
  reviewer: VerificationReviewer;
  role: UserRole;
  trigger: React.ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const [remindedIds, setRemindedIds] = useState<Record<string, string>>({});

  const assignedApps = MOCK_APPLICATIONS.filter(
    (app) => app.assignedReviewerId === reviewer.id
  );
  const activeCount = assignedApps.filter(
    (a) => a.status !== "Approved" && a.status !== "Rejected"
  ).length;

  function handleSendReminder(appId: string) {
    const timeStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setRemindedIds((prev) => ({ ...prev, [appId]: `Sent at ${timeStr}` }));
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[54vw] lg:w-[50vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#E8EAED] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="font-mono text-xs font-semibold text-[#1967D2]">
              {reviewer.reviewerCode}
            </span>
            <NeutralToneBadge
              label={reviewer.status}
              tone={
                reviewer.status === "Available"
                  ? "success"
                  : reviewer.status === "At Capacity"
                    ? "warning"
                    : "neutral"
              }
            />
          </div>
          <SheetTitle className="mt-1 text-base font-semibold text-[#1F1F1F]">
            {reviewer.fullName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#5F6368]">
            {reviewer.email} · {reviewer.specialization}
          </SheetDescription>
        </SheetHeader>

        {/* Flat 3-Stat Hairline Strip */}
        <div className="grid grid-cols-3 divide-x divide-[#E8EAED] border-b border-[#E8EAED] bg-[#F8F9FA] text-center">
          <div className="py-3">
            <p className="text-[11px] text-[#5F6368]">Active</p>
            <p className="text-base font-semibold text-[#1F1F1F]">{activeCount}</p>
          </div>
          <div className="py-3">
            <p className="text-[11px] text-[#5F6368]">Completed</p>
            <p className="text-base font-semibold text-[#137333]">
              {reviewer.completedReviews}
            </p>
          </div>
          <div className="py-3">
            <p className="text-[11px] text-[#5F6368]">Avg SLA</p>
            <p className="text-base font-semibold text-[#1F1F1F]">
              {reviewer.avgTurnaroundHours}h
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F4] px-6 py-4">
          {assignedApps.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#5F6368]">
              No applications assigned to this reviewer.
            </p>
          ) : (
            assignedApps.map((app) => {
              const isPendingAction =
                app.status === "Submitted" ||
                app.status === "Under Review" ||
                app.status === "Awaiting Clarification";

              return (
                <div
                  key={app.applicationId}
                  className="py-3.5 first:pt-0 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#1F1F1F]">
                          {app.applicationId}
                        </span>
                        <ApplicationStatusBadge status={app.status} />
                      </div>
                      <p className="truncate text-xs font-medium text-[#1F1F1F]">
                        {app.title}
                      </p>
                      <p className="text-[11px] text-[#5F6368]">
                        {app.vendorCompanyName} · {formatDateShort(app.updatedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {role === "master_admin" && isPendingAction && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleSendReminder(app.applicationId)}
                          className="h-8 rounded-full border-[#D2E3FC] bg-[#E8F0FE] px-3 text-[11px] font-medium text-[#1967D2] hover:bg-[#D2E3FC]/60 cursor-pointer"
                        >
                          <Send className="mr-1 size-3" />
                          Notify
                        </Button>
                      )}
                      <RecordDetailSheet
                        application={app}
                        role={role}
                        triggerLabel="Open"
                      />
                    </div>
                  </div>

                  {remindedIds[app.applicationId] && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-[#E6F4EA] px-3 py-1.5 text-[11px] font-medium text-[#137333]">
                      <Mail className="size-3.5" />
                      Reminder sent ({remindedIds[app.applicationId]}).
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
