"use client";

import React, { useState } from "react";
import { Eye, Plus, Trash2, UserCheck } from "lucide-react";
import { MOCK_READ_MASTERS } from "@/features/vendors/mock-vendors";
import { SuccessBanner } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateShort } from "@/lib/utils/format";
import type { ReadMasterAccount } from "@/types/crm";

export function AddReadMasterDialog({
  onCreated,
  triggerLabel = "Add Read Master",
}: {
  onCreated?: (account: ReadMasterAccount) => void;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Executive Oversight");
  const [tempPassword, setTempPassword] = useState("ReadMaster#2026");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    const next: ReadMasterAccount = {
      id: `rm-${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim(),
      department: department.trim() || "Audit & Oversight",
      status: "Invited",
      createdAt: "2026-12-14T12:00:00Z",
    };
    onCreated?.(next);
    setFullName("");
    setEmail("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full border-[#DADCE0] bg-white px-4 text-xs font-medium text-[#1F1F1F] hover:bg-[#F1F3F4] cursor-pointer"
          />
        }
      >
        <Plus className="mr-1.5 size-3.5 text-[#1A73E8]" />
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-[#1F1F1F]">
            <Eye className="size-4 text-[#1A73E8]" />
            Create Read Master Account
          </DialogTitle>
          <DialogDescription className="text-xs text-[#5F6368]">
            Read Master receives full visibility across vendors, applications, payment records, and verification queues without edit permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="rm-name" className="text-xs font-medium">
              Full Name
            </Label>
            <Input
              id="rm-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g.Vikram Sethi"
              className="h-10 rounded-xl border-[#E8EAED]"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rm-email" className="text-xs font-medium">
              Corporate Email
            </Label>
            <Input
              id="rm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="auditor@gea-sk.internal"
              className="h-10 rounded-xl border-[#E8EAED]"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rm-dept" className="text-xs font-medium">
              Department / Scope
            </Label>
            <Input
              id="rm-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-10 rounded-xl border-[#E8EAED]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rm-pass" className="text-xs font-medium">
              Initial Login Password
            </Label>
            <Input
              id="rm-pass"
              value={tempPassword}
              onChange={(e) => setTempPassword(e.target.value)}
              className="h-10 rounded-xl border-[#E8EAED] font-mono text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="h-9 rounded-full border-[#DADCE0] px-4 text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-9 rounded-full bg-[#1A73E8] px-5 text-xs font-medium text-white hover:bg-[#1765CC] cursor-pointer"
            >
              Create Read Master
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReadMasterListPanel() {
  const [accounts, setAccounts] = useState<ReadMasterAccount[]>(MOCK_READ_MASTERS);
  const [notice, setNotice] = useState<string | null>(null);

  function handleCreated(account: ReadMasterAccount) {
    setAccounts((prev) => [account, ...prev]);
    setNotice(`Created Read Master account for ${account.fullName}.`);
  }

  function handleDelete(account: ReadMasterAccount) {
    setAccounts((prev) => prev.filter((item) => item.id !== account.id));
    setNotice(`Removed Read Master access for ${account.fullName}.`);
  }

  return (
    <div className="space-y-4">
      {notice && <SuccessBanner title="Read Master Updated" description={notice} />}

      <div className="crm-card overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <UserCheck className="size-4 text-[#1A73E8]" />
            <div>
              <h3 className="text-sm font-semibold text-[#1F1F1F]">
                Read Master Accounts ({accounts.length})
              </h3>
              <p className="text-xs text-[#5F6368]">
                Full read-only oversight across vendors, applications, payment records, and verification.
              </p>
            </div>
          </div>

          <AddReadMasterDialog onCreated={handleCreated} />
        </div>

        <div className="divide-y divide-[#F1F3F4]">
          {accounts.map((rm) => (
            <div
              key={rm.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F8F9FA]"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#1F1F1F]">
                    {rm.fullName}
                  </span>
                  <NeutralToneBadge
                    label={rm.status}
                    tone={rm.status === "Active" ? "success" : "info"}
                  />
                </div>
                <p className="text-xs text-[#5F6368]">
                  {rm.email} · {rm.department} · Added {formatDateShort(rm.createdAt)}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${rm.fullName}`}
                onClick={() => handleDelete(rm)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#5F6368] hover:bg-[#FCE8E6] hover:text-[#C5221F] cursor-pointer"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
