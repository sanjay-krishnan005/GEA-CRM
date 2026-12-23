"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function MasterSettingsPortal() {
  const { activeUser } = useRoleContext();
  const [autoCcCentral, setAutoCcCentral] = useState(true);
  const [requireBankBeforeSettlement, setRequireBankBeforeSettlement] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[#6B7280]">
          Central admin profile, financial controls, and audit preferences.
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {savedNotice}
        </div>
      )}

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-12">
            <AvatarFallback className="bg-[#6D28D9] text-sm font-bold text-white">
              {activeUser.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {activeUser.fullName}
              </h2>
              <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                Super Admin
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-3.5" />
                {activeUser.organizationName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5" />
                {activeUser.email}
              </span>
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
          <ShieldCheck className="size-3.5" />
          Full Platform Control
        </span>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#0F172A]">
          Financial &amp; Email Controls
        </h3>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Copy Central Audit on all outgoing Partner &amp; University emails
            </p>
            <p className="text-xs text-[#475569]">
              Keeps every follow-up and reminder logged in Application Mail Track.
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoCcCentral}
            onChange={(e) => setAutoCcCentral(e.target.checked)}
            className="size-4 accent-[#6D28D9]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Verify Partner Bank Details before marking commission Settled
            </p>
            <p className="text-xs text-[#475569]">
              Ensures payout bank details are complete on each Partner profile.
            </p>
          </div>
          <input
            type="checkbox"
            checked={requireBankBeforeSettlement}
            onChange={(e) => setRequireBankBeforeSettlement(e.target.checked)}
            className="size-4 accent-[#6D28D9]"
          />
        </label>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => setSavedNotice("Super Admin settings saved.")}
            className="h-10 rounded-xl bg-[#6D28D9] px-5 text-sm font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
