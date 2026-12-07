"use client";

import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import { MOCK_SUB_VENDORS } from "@/features/sub-vendors/mock-sub-vendors";
import { PageHeader } from "@/components/common/page-header";
import { SuccessBanner } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateShort } from "@/lib/utils/format";
import type { SubVendorAccount } from "@/types/crm";

export function VendorSubVendorsView() {
  const [subVendors, setSubVendors] = useState<SubVendorAccount[]>(() =>
    MOCK_SUB_VENDORS.filter((sub) => sub.parentVendorId === "vnd-001")
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [invitedMessage, setInvitedMessage] = useState<string | null>(null);

  function handleAddSubVendor(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !department.trim()) return;
    const created: SubVendorAccount = {
      id: `sub-${Date.now()}`,
      parentVendorId: "vnd-001",
      fullName: fullName.trim(),
      email: email.trim(),
      department: department.trim(),
      assignedApplicationsCount: 0,
      status: "Invited",
      createdAt: "2026-12-07T10:00:00Z",
    };
    setSubVendors((prev) => [created, ...prev]);
    setInvitedMessage(
      `${created.fullName} (${created.email}) has been added as a sub-vendor.`
    );
    setFullName("");
    setEmail("");
    setDepartment("");
    setDialogOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sub-vendors (Optional)"
        description="Adding sub-vendors is completely optional. Invite team members only if you want help completing parts of an application."
        actions={
          <Button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
          >
            <UserPlus className="mr-1.5 size-3.5" />
            Add Sub-vendor
          </Button>
        }
      />

      {invitedMessage && (
        <SuccessBanner
          title="Sub-vendor Added"
          description={invitedMessage}
        />
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {subVendors.map((sub) => (
          <div key={sub.id} className="crm-card rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#171717]">
                  {sub.fullName}
                </h2>
                <p className="text-xs text-[#777777]">{sub.email}</p>
              </div>
              <NeutralToneBadge
                label={sub.status}
                tone={sub.status === "Active" ? "success" : "info"}
              />
            </div>
            <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-3 text-xs text-[#777777]">
              <span>{sub.department}</span>
              <span>
                {sub.assignedApplicationsCount} assigned · Added{" "}
                {formatDateShort(sub.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Add a Sub-vendor Helper
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              They will only see applications assigned to them by your company.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubVendor} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="sub-name" className="text-xs font-medium">
                Full Name *
              </Label>
              <Input
                id="sub-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Sara Lindholm"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sub-email" className="text-xs font-medium">
                Work Email *
              </Label>
              <Input
                id="sub-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="s.lindholm@nordicprecision.io"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sub-dept" className="text-xs font-medium">
                Team / Department *
              </Label>
              <Input
                id="sub-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Finance & Tax"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white cursor-pointer"
              >
                Create Sub-vendor Login
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
