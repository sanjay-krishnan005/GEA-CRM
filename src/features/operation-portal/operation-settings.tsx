"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Settings, ShieldCheck } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function OperationSettingsPortal() {
  const { activeUser } = useRoleContext();
  const [autoCcEmails, setAutoCcEmails] = useState(true);
  const [requirePassportCheck, setRequirePassportCheck] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
        <h1 className="inline-flex items-center gap-2 text-xl font-bold text-[#0F172A]">
          <Settings className="size-5 text-[#0F766E]" />
          Operational Settings
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Your Operations profile, verification checklist rules, and email preferences.
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {savedNotice}
        </div>
      )}

      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-12">
            <AvatarFallback className="bg-[#0F766E] text-sm font-bold text-white">
              {activeUser.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {activeUser.fullName}
              </h2>
              <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
                Operations Access
              </span>
            </div>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#475569]">
              <Mail className="size-3.5" />
              {activeUser.email}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
          <ShieldCheck className="size-3.5" />
          Active Team Account
        </span>
      </div>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.05)] space-y-4">
        <h3 className="text-base font-semibold text-[#0F172A]">
          Verification &amp; Notification Preferences
        </h3>
        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Require passport &amp; English check before forwarding
            </p>
            <p className="text-xs text-[#475569]">
              Ensures key documents are verified before a university can review.
            </p>
          </div>
          <input
            type="checkbox"
            checked={requirePassportCheck}
            onChange={(e) => setRequirePassportCheck(e.target.checked)}
            className="size-4 accent-[#0F766E]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Copy Central Audit on outgoing follow-up emails
            </p>
            <p className="text-xs text-[#475569]">
              Logs every partner or university email in Super Admin Mail Track.
            </p>
          </div>
          <input
            type="checkbox"
            checked={autoCcEmails}
            onChange={(e) => setAutoCcEmails(e.target.checked)}
            className="size-4 accent-[#0F766E]"
          />
        </label>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => setSavedNotice("Operational preferences saved.")}
            className="h-10 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
}
