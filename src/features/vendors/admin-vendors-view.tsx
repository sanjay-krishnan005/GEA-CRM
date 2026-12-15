"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { MOCK_REVIEWERS } from "@/features/verification/mock-verification";
import { PageHeader } from "@/components/common/page-header";
import { SuccessBanner } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { VendorDetailSheet } from "@/components/common/vendor-detail-sheet";
import { DataTable, type CrmColumnDef } from "@/components/tables/data-table";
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
import type { VendorAccount } from "@/types/crm";

export function AdminVendorsView() {
  const [vendors, setVendors] = useState<VendorAccount[]>(MOCK_VENDORS);
  const [editingVendor, setEditingVendor] = useState<VendorAccount | null>(null);
  const [deletingVendor, setDeletingVendor] = useState<VendorAccount | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingVendor) return;
    const rev = MOCK_REVIEWERS.find(
      (r) => r.id === editingVendor.assignedReviewerId
    );
    const updated: VendorAccount = {
      ...editingVendor,
      assignedReviewerName: rev?.fullName ?? editingVendor.assignedReviewerName,
    };
    setVendors((prev) =>
      prev.map((v) => (v.id === updated.id ? updated : v))
    );
    setNotice(`Updated ${updated.companyName}.`);
    setEditingVendor(null);
  }

  function handleConfirmDelete() {
    if (!deletingVendor) return;
    setVendors((prev) => prev.filter((v) => v.id !== deletingVendor.id));
    setNotice(`Removed ${deletingVendor.companyName}.`);
    setDeletingVendor(null);
  }

  const columns: CrmColumnDef<VendorAccount>[] = [
    {
      accessorKey: "vendorCode",
      header: "Code",
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-[#171717]">
          {row.original.vendorCode}
        </span>
      ),
    },
    {
      accessorKey: "companyName",
      header: "Organization",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-semibold text-[#171717]">
            {row.original.companyName}
          </p>
          <p className="text-[11px] text-[#777777]">
            {row.original.primaryContactName} · {row.original.primaryContactEmail}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "assignedReviewerName",
      header: "Reviewer (Private)",
      cell: ({ row }) =>
        row.original.assignedReviewerName ? (
          <NeutralToneBadge label={row.original.assignedReviewerName} tone="info" />
        ) : (
          <NeutralToneBadge label="Unassigned" tone="warning" />
        ),
    },
    {
      accessorKey: "accountStatus",
      header: "Status",
      cell: ({ row }) => (
        <NeutralToneBadge
          label={row.original.accountStatus}
          tone={
            row.original.accountStatus === "Active"
              ? "success"
              : row.original.accountStatus === "Pending Onboarding"
                ? "warning"
                : "danger"
          }
        />
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-[#777777]">
          {formatDateShort(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <VendorDetailSheet
            vendor={row.original}
            role="master_admin"
            trigger={
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 rounded-full border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
              >
                <Eye className="mr-1 size-3.5 text-[#1A73E8]" />
                View
              </Button>
            }
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Edit ${row.original.companyName}`}
            onClick={() => setEditingVendor(row.original)}
            className="text-[#5F6368] hover:text-[#1F1F1F] cursor-pointer"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Delete ${row.original.companyName}`}
            onClick={() => setDeletingVendor(row.original)}
            className="text-[#C5221F] hover:bg-[#FCE8E6] cursor-pointer"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Vendors"
        actions={
          <Button
            render={<Link href="/admin/vendors/new" />}
            className="h-9 rounded-full bg-[#1A73E8] px-4 text-xs font-medium text-white hover:bg-[#1765CC]"
          >
            <Plus className="mr-1.5 size-3.5" />
            Add Vendor
          </Button>
        }
      />

      {notice && <SuccessBanner title="Updated" description={notice} />}

      <DataTable
        title="Vendor Accounts"
        data={vendors}
        columns={columns}
        searchPlaceholder="Search company or email..."
      />

      {/* Edit Vendor Dialog */}
      <Dialog
        open={editingVendor !== null}
        onOpenChange={(open) => {
          if (!open) setEditingVendor(null);
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Edit Vendor
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Update organization, contact, or assigned verification reviewer.
            </DialogDescription>
          </DialogHeader>
          {editingVendor && (
            <form onSubmit={handleSaveEdit} className="space-y-3.5 pt-2">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Company Name</Label>
                <Input
                  value={editingVendor.companyName}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      companyName: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Contact Name</Label>
                <Input
                  value={editingVendor.primaryContactName}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      primaryContactName: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Contact Email</Label>
                <Input
                  type="email"
                  value={editingVendor.primaryContactEmail}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      primaryContactEmail: e.target.value,
                    })
                  }
                  className="h-9 rounded-xl border-[#E8E8E6]"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">
                  Assigned Verification Reviewer
                </Label>
                <select
                  value={editingVendor.assignedReviewerId ?? ""}
                  onChange={(e) =>
                    setEditingVendor({
                      ...editingVendor,
                      assignedReviewerId: e.target.value,
                    })
                  }
                  className="h-9 w-full rounded-xl border border-[#E8E8E6] bg-white px-3 text-xs"
                >
                  {MOCK_REVIEWERS.map((rev) => (
                    <option key={rev.id} value={rev.id}>
                      {rev.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingVendor(null)}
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

      {/* Delete Vendor Confirmation */}
      <Dialog
        open={deletingVendor !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingVendor(null);
        }}
      >
        <DialogContent className="sm:max-w-sm rounded-2xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Delete Vendor?
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              Remove {deletingVendor?.companyName} from the vendor list?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingVendor(null)}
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
