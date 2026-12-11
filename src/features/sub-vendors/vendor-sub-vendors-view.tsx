"use client";

import React, { useState } from "react";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { MOCK_SUB_VENDORS } from "@/features/sub-vendors/mock-sub-vendors";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, SuccessBanner } from "@/components/common/state-panels";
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
  const [editingSub, setEditingSub] = useState<SubVendorAccount | null>(null);
  const [deletingSub, setDeletingSub] = useState<SubVendorAccount | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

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
    setNotice(`${created.fullName} (${created.email}) added.`);
    setFullName("");
    setEmail("");
    setDepartment("");
    setDialogOpen(false);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSub) return;
    setSubVendors((prev) =>
      prev.map((s) => (s.id === editingSub.id ? editingSub : s))
    );
    setNotice(`Updated ${editingSub.fullName}.`);
    setEditingSub(null);
  }

  function handleConfirmDelete() {
    if (!deletingSub) return;
    setSubVendors((prev) => prev.filter((s) => s.id !== deletingSub.id));
    setNotice(`Removed ${deletingSub.fullName}.`);
    setDeletingSub(null);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sub-vendors"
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

      {notice && <SuccessBanner title="Updated" description={notice} />}

      {subVendors.length === 0 ? (
        <EmptyState
          title="No sub-vendors"
          description="Adding sub-vendors is optional. Add a team member whenever you want help creating or managing applications."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {subVendors.map((sub) => (
            <div key={sub.id} className="crm-card rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-[#171717]">
                    {sub.fullName}
                  </h2>
                  <p className="truncate text-xs text-[#777777]">{sub.email}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <NeutralToneBadge
                    label={sub.status}
                    tone={sub.status === "Active" ? "success" : "info"}
                  />
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Edit ${sub.fullName}`}
                    onClick={() => setEditingSub(sub)}
                    className="text-[#555553] hover:text-[#171717] cursor-pointer"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${sub.fullName}`}
                    onClick={() => setDeletingSub(sub)}
                    className="text-[#B42318] hover:bg-[#FCE8E8] cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#E8E8E6] pt-3 text-xs text-[#777777]">
                <span>{sub.department}</span>
                <span>
                  {sub.assignedApplicationsCount} apps · Added{" "}
                  {formatDateShort(sub.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Sub-vendor Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Add Sub-vendor
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Sub-vendors can create and submit applications for your company.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubVendor} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <Label htmlFor="sub-name" className="text-xs font-medium">
                Full Name *
              </Label>
              <Input
                id="sub-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Sara Lindholm"
                className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="sub-email" className="text-xs font-medium">
                Work Email *
              </Label>
              <Input
                id="sub-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="s.lindholm@nordicprecision.io"
                className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="sub-dept" className="text-xs font-medium">
                Department *
              </Label>
              <Input
                id="sub-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Admissions & Compliance"
                className="h-9 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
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
                Create Sub-vendor
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Sub-vendor Dialog */}
      <Dialog
        open={editingSub !== null}
        onOpenChange={(open) => {
          if (!open) setEditingSub(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Edit Sub-vendor
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Update sub-vendor details or status.
            </DialogDescription>
          </DialogHeader>
          {editingSub && (
            <form onSubmit={handleSaveEdit} className="space-y-3.5 pt-2">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Full Name</Label>
                <Input
                  value={editingSub.fullName}
                  onChange={(e) =>
                    setEditingSub({ ...editingSub, fullName: e.target.value })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Email</Label>
                <Input
                  type="email"
                  value={editingSub.email}
                  onChange={(e) =>
                    setEditingSub({ ...editingSub, email: e.target.value })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Department</Label>
                <Input
                  value={editingSub.department}
                  onChange={(e) =>
                    setEditingSub({ ...editingSub, department: e.target.value })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingSub(null)}
                  className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-9 rounded-xl bg-[#171717] text-xs text-white cursor-pointer"
                >
                  Save
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Sub-vendor Confirmation */}
      <Dialog
        open={deletingSub !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingSub(null);
        }}
      >
        <DialogContent className="sm:max-w-sm rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Remove Sub-vendor?
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Remove {deletingSub?.fullName} from your team?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingSub(null)}
              className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              className="h-9 rounded-xl bg-[#B42318] text-xs text-white hover:bg-[#931C13] cursor-pointer"
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
