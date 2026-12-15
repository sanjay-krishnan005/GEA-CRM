"use client";

import React, { useState } from "react";
import { Clock, Eye, Pencil, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { ReviewerDetailSheet } from "@/components/common/reviewer-detail-sheet";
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
import type { VerificationReviewer } from "@/types/crm";

export function AdminVerificationTeamView() {
  const [reviewers, setReviewers] = useState<VerificationReviewer[]>(MOCK_REVIEWERS);
  const [addOpen, setAddOpen] = useState(false);
  const [editingReviewer, setEditingReviewer] =
    useState<VerificationReviewer | null>(null);
  const [deletingReviewer, setDeletingReviewer] =
    useState<VerificationReviewer | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newSpec, setNewSpec] = useState("");
  const [newPassword, setNewPassword] = useState("Verify-7142!Gea");

  function handleAddReviewer(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const nextNum = reviewers.length + 1;
    const code = `C-0${nextNum}`;
    const created: VerificationReviewer = {
      id: `ver-${Date.now()}`,
      reviewerCode: code,
      fullName: `Reviewer ${code} (${newName.trim()})`,
      email: newEmail.trim(),
      specialization: newSpec.trim() || "General Verification",
      activeAssignments: 0,
      completedReviews: 0,
      avgTurnaroundHours: 16,
      status: "Available",
    };
    setReviewers((prev) => [...prev, created]);
    setNotice(
      `Added ${created.fullName} (${created.email}) with temporary password ${newPassword}.`
    );
    setNewName("");
    setNewEmail("");
    setNewSpec("");
    setAddOpen(false);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingReviewer) return;
    setReviewers((prev) =>
      prev.map((r) => (r.id === editingReviewer.id ? editingReviewer : r))
    );
    setNotice(`Updated ${editingReviewer.fullName}.`);
    setEditingReviewer(null);
  }

  function handleConfirmDelete() {
    if (!deletingReviewer) return;
    setReviewers((prev) => prev.filter((r) => r.id !== deletingReviewer.id));
    setNotice(`Removed ${deletingReviewer.fullName}.`);
    setDeletingReviewer(null);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Verification Team"
        actions={
          <Button
            type="button"
            onClick={() => setAddOpen(true)}
            className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC] cursor-pointer"
          >
            <Plus className="mr-1.5 size-3.5" />
            Add Verification Member
          </Button>
        }
      />

      {notice && <SuccessBanner title="Team Updated" description={notice} />}

      {reviewers.length === 0 ? (
        <EmptyState
          title="No verification reviewers"
          description="Add a verification team member to review incoming submissions."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {reviewers.map((rev) => (
            <div key={rev.id} className="crm-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#171717] text-xs font-semibold text-white">
                    {rev.reviewerCode}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171717]">
                      {rev.fullName}
                    </p>
                    <p className="truncate text-xs text-[#777777]">{rev.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Edit ${rev.fullName}`}
                    onClick={() => setEditingReviewer(rev)}
                    className="text-[#555553] hover:text-[#171717] cursor-pointer"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Delete ${rev.fullName}`}
                    onClick={() => setDeletingReviewer(rev)}
                    className="text-[#B42318] hover:bg-[#FCE8E8] cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs text-[#555553]">
                  {rev.specialization}
                </p>
                <NeutralToneBadge
                  label={rev.status}
                  tone={rev.status === "Available" ? "success" : "warning"}
                />
              </div>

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

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#1967D2]">
                  <ShieldCheck className="size-3.5" />
                  Identity hidden from vendors
                </span>
                <ReviewerDetailSheet
                  reviewer={rev}
                  role="master_admin"
                  trigger={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
                    >
                      <Eye className="mr-1 size-3.5 text-[#1A73E8]" />
                      View Work
                    </Button>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Verification Member Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Add Verification Member
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Create a login for a new C Verification reviewer.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddReviewer} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Full Name *</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. R. Johansson"
                className="h-9 rounded-xl border-[#E8E8E6]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Work Email *</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="c05.verify@gea-sk.com"
                className="h-9 rounded-xl border-[#E8E8E6]"
                required
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Specialization</Label>
              <Input
                value={newSpec}
                onChange={(e) => setNewSpec(e.target.value)}
                placeholder="e.g. Student Marksheets & Education"
                className="h-9 rounded-xl border-[#E8E8E6]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Temporary Password</Label>
              <div className="flex gap-2">
                <Input
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-9 flex-1 rounded-xl border-[#E8E8E6] font-mono text-xs"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setNewPassword(
                      `Verify-${Math.floor(1000 + Math.random() * 9000)}!Gea`
                    )
                  }
                  className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
                >
                  <RefreshCw className="size-3.5" />
                </Button>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-xl border-[#E8E8E6] text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-xl bg-[#171717] text-xs text-white cursor-pointer"
              >
                Create Reviewer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Reviewer Dialog */}
      <Dialog
        open={editingReviewer !== null}
        onOpenChange={(open) => {
          if (!open) setEditingReviewer(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Edit Reviewer
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Update reviewer profile or availability status.
            </DialogDescription>
          </DialogHeader>
          {editingReviewer && (
            <form onSubmit={handleSaveEdit} className="space-y-3.5 pt-2">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Display Name</Label>
                <Input
                  value={editingReviewer.fullName}
                  onChange={(e) =>
                    setEditingReviewer({
                      ...editingReviewer,
                      fullName: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Email</Label>
                <Input
                  type="email"
                  value={editingReviewer.email}
                  onChange={(e) =>
                    setEditingReviewer({
                      ...editingReviewer,
                      email: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Specialization</Label>
                <Input
                  value={editingReviewer.specialization}
                  onChange={(e) =>
                    setEditingReviewer({
                      ...editingReviewer,
                      specialization: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Status</Label>
                <select
                  value={editingReviewer.status}
                  onChange={(e) =>
                    setEditingReviewer({
                      ...editingReviewer,
                      status: e.target.value as VerificationReviewer["status"],
                    })
                  }
                  className="h-9 w-full rounded-xl border border-[#E8E8E6] bg-white px-3 text-xs"
                >
                  <option value="Available">Available</option>
                  <option value="At Capacity">At Capacity</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingReviewer(null)}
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

      {/* Delete Reviewer Confirmation */}
      <Dialog
        open={deletingReviewer !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingReviewer(null);
        }}
      >
        <DialogContent className="sm:max-w-sm rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Remove Reviewer?
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Remove {deletingReviewer?.fullName} from the verification team?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingReviewer(null)}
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
