"use client";

import React, { useState } from "react";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { RecordDetailSheet } from "@/components/common/record-detail-sheet";
import {
  ApplicationStatusBadge,
  NeutralToneBadge,
} from "@/components/common/status-badge";
import { VendorLedgerPanel } from "@/components/common/vendor-ledger-panel";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatDateShort } from "@/lib/utils/format";
import type { UserRole, VendorAccount } from "@/types/crm";
import { cn } from "cn";

export function VendorDetailSheet({
  vendor,
  role,
  trigger,
}: {
  vendor: VendorAccount;
  role: UserRole;
  trigger: React.ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"ledger" | "applications">("ledger");
  const vendorApps = MOCK_APPLICATIONS.filter((a) => a.vendorId === vendor.id);
  const readOnly = role === "read_master";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent
        side="right"
        className="flex w-[94vw] sm:w-[54vw] lg:w-[50vw] flex-col bg-white p-0"
      >
        <SheetHeader className="border-b border-[#E8EAED] px-6 py-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="font-mono text-xs font-semibold text-[#1967D2]">
              {vendor.vendorCode}
            </span>
            <NeutralToneBadge
              label={vendor.accountStatus}
              tone={
                vendor.accountStatus === "Active"
                  ? "success"
                  : vendor.accountStatus === "Pending Onboarding"
                    ? "warning"
                    : "danger"
              }
            />
            {vendor.assignedReviewerName && (
              <span className="text-xs text-[#5F6368]">
                · {vendor.assignedReviewerName}
              </span>
            )}
          </div>
          <SheetTitle className="text-base font-semibold text-[#1F1F1F]">
            {vendor.companyName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#5F6368]">
            {vendor.country} · {vendor.industrySector} · Reg #{vendor.registrationNumber}
          </SheetDescription>

          <div className="flex items-center gap-1 pt-2">
            <button
              type="button"
              onClick={() => setTab("ledger")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                tab === "ledger"
                  ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
                  : "text-[#5F6368] hover:bg-[#F1F3F4]"
              )}
            >
              Profile &amp; Commissions
            </button>
            <button
              type="button"
              onClick={() => setTab("applications")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                tab === "applications"
                  ? "bg-[#E8F0FE] text-[#1967D2] font-semibold"
                  : "text-[#5F6368] hover:bg-[#F1F3F4]"
              )}
            >
              Applications ({vendorApps.length})
            </button>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto bg-[#F8F9FA] p-6">
          {tab === "ledger" ? (
            <VendorLedgerPanel
              vendor={vendor}
              viewMode="admin"
              readOnly={readOnly}
            />
          ) : (
            <div className="crm-card overflow-hidden rounded-xl">
              {vendorApps.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-[#5F6368]">
                  No applications submitted by this vendor yet.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F3F4]">
                  {vendorApps.map((app) => (
                    <div
                      key={app.applicationId}
                      className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F8F9FA]"
                    >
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
                          Updated {formatDateShort(app.updatedAt)} · v
                          {app.currentVersion}
                        </p>
                      </div>
                      <RecordDetailSheet
                        application={app}
                        role={role}
                        triggerLabel="Open"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
