"use client";

import React, { useState } from "react";
import { FileUp } from "lucide-react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, SuccessBanner } from "@/components/common/state-panels";
import { ApplicationStatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function SubVendorCorrectionsView() {
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const corrections = MOCK_APPLICATIONS.filter(
    (app) =>
      app.assignedSubVendorId === "sub-01" &&
      app.status === "Awaiting Clarification" &&
      !resolvedIds.includes(app.applicationId)
  );

  function handleSubmitCorrection(appId: string, currentVersion: number) {
    setResolvedIds((prev) => [...prev, appId]);
    setSuccessMsg(
      `Updated response and Version ${currentVersion + 1} file submitted for ${appId}.`
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Corrections Needed"
        description="Answer clarification questions and upload corrected documents. Older versions are kept automatically."
      />

      {successMsg && (
        <SuccessBanner title="Update Submitted" description={successMsg} />
      )}

      {corrections.length === 0 ? (
        <EmptyState
          title="All corrections completed"
          description="No assigned tasks currently need clarification."
        />
      ) : (
        <div className="space-y-4">
          {corrections.map((app) => (
            <div
              key={app.applicationId}
              className="crm-card rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#171717]">
                    {app.applicationId} · Version {app.currentVersion}
                  </span>
                  <ApplicationStatusBadge status={app.status} />
                </div>
              </div>

              <h2 className="text-base font-semibold text-[#171717]">
                {app.title}
              </h2>

              <p className="rounded-xl border border-[#F5DFAF] bg-[#FFF0D6]/50 px-3.5 py-2.5 text-xs text-[#6E490D]">
                <span className="font-semibold">Question from review: </span>
                {app.clarificationNote}
              </p>

              <div className="space-y-2">
                <Textarea
                  value={noteById[app.applicationId] ?? ""}
                  onChange={(e) =>
                    setNoteById((prev) => ({
                      ...prev,
                      [app.applicationId]: e.target.value,
                    }))
                  }
                  placeholder="Write a short explanation of your update..."
                  className="min-h-20 rounded-xl border-[#E8E8E6] bg-[#FAFAFA] text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E8E8E6] bg-white px-3 text-xs font-medium text-[#171717] hover:bg-[#F5F5F3]">
                    <FileUp className="size-3.5" />
                    Attach Updated File
                    <input type="file" className="sr-only" />
                  </label>
                  <Button
                    type="button"
                    onClick={() =>
                      handleSubmitCorrection(
                        app.applicationId,
                        app.currentVersion
                      )
                    }
                    className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
                  >
                    Submit Version {app.currentVersion + 1} Update
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
