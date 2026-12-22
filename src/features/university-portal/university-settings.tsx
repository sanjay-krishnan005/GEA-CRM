"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Mail, Settings, ShieldCheck } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function UniversitySettingsPortal() {
  const { activeUser } = useRoleContext();
  const [notifyNewApplications, setNotifyNewApplications] = useState(true);
  const [requireConditionsNote, setRequireConditionsNote] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)]">
        <h1 className="inline-flex items-center gap-2 text-xl font-bold text-[#0F172A]">
          <Settings className="size-5 text-[#B45309]" />
          University Settings
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Your admissions office account, notification preferences, and review workflow settings.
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
            <AvatarFallback className="bg-[#B45309] text-sm font-bold text-white">
              {activeUser.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                {activeUser.fullName}
              </h2>
              <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]">
                Admissions Access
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
          Active University Account
        </span>
      </div>

      <div className="rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.05)] space-y-4">
        <h3 className="text-base font-semibold text-[#0F172A]">
          Admissions &amp; Notification Preferences
        </h3>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAF7F0] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Email alerts when Operations sends a verified application
            </p>
            <p className="text-xs text-[#475569]">
              Notifies your admissions desk as soon as an application is ready for review.
            </p>
          </div>
          <input
            type="checkbox"
            checked={notifyNewApplications}
            onChange={(e) => setNotifyNewApplications(e.target.checked)}
            className="size-4 accent-[#B45309]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FAF7F0] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Require clear conditions note on Conditional Offers
            </p>
            <p className="text-xs text-[#475569]">
              Helps GEA Operations follow up quickly on remaining student conditions.
            </p>
          </div>
          <input
            type="checkbox"
            checked={requireConditionsNote}
            onChange={(e) => setRequireConditionsNote(e.target.checked)}
            className="size-4 accent-[#B45309]"
          />
        </label>

        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => setSavedNotice("University admissions preferences saved.")}
            className="h-10 rounded-xl bg-[#B45309] px-5 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
          >
            Save Preferences
          </Button>
        </div>
      </div>
    </div>
  );
}
