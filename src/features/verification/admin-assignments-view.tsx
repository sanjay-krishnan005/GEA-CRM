"use client";

import React, { useState } from "react";
import { CheckCircle2, Lock, Send, UserPlus } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { SuccessBanner } from "@/components/common/state-panels";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/utils/format";

export function AdminAssignmentsView() {
  const initialApps = MOCK_APPLICATIONS.filter((a) => a.status !== "Draft");
  const [selectedAppId, setSelectedAppId] = useState<string>(
    initialApps.find((a) => !a.assignedReviewerId)?.applicationId ??
      initialApps[0]?.applicationId ??
      ""
  );
  const [assignedReviewerMap, setAssignedReviewerMap] = useState<
    Record<string, string>
  >(() => {
    const map: Record<string, string> = {};
    for (const app of initialApps) {
      if (app.assignedReviewerId) {
        map[app.applicationId] = app.assignedReviewerId;
      }
    }
    return map;
  });
  const [chosenReviewerId, setChosenReviewerId] = useState<string>(
    MOCK_REVIEWERS[0].id
  );
  const [confirmStep, setConfirmStep] = useState(false);
  const [notificationSent, setNotificationSent] = useState<string | null>(null);

  const selectedApp = initialApps.find(
    (a) => a.applicationId === selectedAppId
  );
  const chosenReviewer = MOCK_REVIEWERS.find((r) => r.id === chosenReviewerId);

  function handleSelectApp(appId: string) {
    setSelectedAppId(appId);
    setChosenReviewerId(assignedReviewerMap[appId] ?? MOCK_REVIEWERS[0].id);
    setConfirmStep(false);
    setNotificationSent(null);
  }

  function handleConfirmAndNotify() {
    if (!selectedApp || !chosenReviewer) return;
    setAssignedReviewerMap((prev) => ({
      ...prev,
      [selectedApp.applicationId]: chosenReviewer.id,
    }));
    setConfirmStep(false);
    setNotificationSent(
      `Assigned ${chosenReviewer.fullName} to ${selectedApp.applicationId} (${selectedApp.anonymizedRef}) and sent an email notification without disclosing vendor details.`
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assign Verification"
        description="Open an application, pick an available reviewer, confirm, and send the assignment notification."
        confidentialityNote="Vendor-to-reviewer assignments remain strictly private to Master Admin"
      />

      {notificationSent && (
        <SuccessBanner
          title="Assignment Confirmed & Reviewer Notified"
          description={notificationSent}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Step 1: Open an application */}
        <div className="crm-card rounded-2xl p-5 space-y-3 lg:col-span-6">
          <h2 className="text-sm font-semibold text-[#171717]">
            1. Select an Application
          </h2>
          <div className="space-y-2">
            {initialApps.map((app) => {
              const assignedId = assignedReviewerMap[app.applicationId];
              const assignedRev = MOCK_REVIEWERS.find((r) => r.id === assignedId);
              const isSelected = app.applicationId === selectedAppId;
              return (
                <button
                  key={app.applicationId}
                  type="button"
                  onClick={() => handleSelectApp(app.applicationId)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#171717] bg-white shadow-xs"
                      : "border-[#E8E8E6] bg-[#FAFAF8] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#171717]">
                      {app.applicationId}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#171717]">
                    {app.vendorCompanyName} — {app.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#777777]">
                    <span>Submitted {formatDateShort(app.submittedAt)}</span>
                    <NeutralToneBadge
                      label={assignedRev ? assignedRev.reviewerCode : "Needs Reviewer"}
                      tone={assignedRev ? "info" : "warning"}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Steps 2-4: Select reviewer, confirm, and notify */}
        <div className="crm-card rounded-2xl p-5 sm:p-6 space-y-5 lg:col-span-6 h-fit">
          {selectedApp ? (
            <>
              <div className="border-b border-[#E8E8E6] pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  Selected Application
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#171717]">
                  {selectedApp.applicationId} · {selectedApp.vendorCompanyName}
                </p>
                <p className="text-xs text-[#777777]">{selectedApp.title}</p>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#171717]">
                  2. Choose an Available Reviewer
                </h2>
                <div className="space-y-2">
                  {MOCK_REVIEWERS.map((rev) => {
                    const active = rev.id === chosenReviewerId;
                    return (
                      <button
                        key={rev.id}
                        type="button"
                        onClick={() => {
                          setChosenReviewerId(rev.id);
                          setConfirmStep(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#171717] bg-[#171717] text-white"
                            : "border-[#E8E8E6] bg-[#FAFAF8] text-[#171717] hover:bg-white"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold">{rev.fullName}</p>
                          <p
                            className={`text-[11px] ${
                              active ? "text-white/75" : "text-[#777777]"
                            }`}
                          >
                            {rev.specialization}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-medium ${
                            active ? "text-white/90" : "text-[#555553]"
                          }`}
                        >
                          {rev.activeAssignments} active
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#E6EEFF]/60 px-3.5 py-2.5 text-[11px] font-medium text-[#315FB8]">
                <Lock className="size-3.5 shrink-0" />
                The reviewer will only see reference {selectedApp.anonymizedRef}, never{" "}
                {selectedApp.vendorCompanyName}.
              </div>

              {!confirmStep ? (
                <Button
                  type="button"
                  onClick={() => setConfirmStep(true)}
                  className="h-10 w-full rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
                >
                  <UserPlus className="mr-1.5 size-4" />
                  3. Confirm Assignment
                </Button>
              ) : (
                <div className="rounded-xl border border-[#BEE5C9] bg-[#DDF3E3]/60 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#237A43]">
                    <CheckCircle2 className="size-4" />
                    Ready to assign {chosenReviewer?.fullName} to{" "}
                    {selectedApp.applicationId}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      onClick={handleConfirmAndNotify}
                      className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white cursor-pointer"
                    >
                      <Send className="mr-1.5 size-3.5" />
                      4. Send Assignment Notification
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmStep(false)}
                      className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
