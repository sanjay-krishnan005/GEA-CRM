"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MasterSettingsPortal() {
  const { activeUser } = useRoleContext();
  const { universities } = useCrmStore();
  const [autoCcCentral, setAutoCcCentral] = useState(true);
  const [requireBankBeforeSettlement, setRequireBankBeforeSettlement] =
    useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Team & University User Invitation state
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<
    "operation" | "university" | "master_admin"
  >("operation");
  const [inviteUniversityId, setInviteUniversityId] = useState(
    universities[0]?.id ?? "uni-kth"
  );
  const [inviting, setInviting] = useState(false);

  async function handleInviteStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    setInviting(true);
    try {
      const resolvedUniId = inviteUniversityId || universities[0]?.id || "";
      const uni = universities.find((u) => u.id === resolvedUniId);
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: inviteName.trim(),
          email: inviteEmail.trim(),
          role: inviteRole,
          universityId: inviteRole === "university" ? resolvedUniId : null,
          organizationName:
            inviteRole === "university"
              ? uni?.name ?? "Partner University"
              : "GEA-SK Central",
        }),
      });
      const data = (await res.json()) as { mode?: string; error?: string };
      if (!res.ok) {
        setSavedNotice(data.error || "Unable to send user invite.");
      } else if (data.mode === "preview") {
        setSavedNotice(
          `Invite queued for ${inviteEmail.trim()} (${inviteRole}). Configure Supabase + Resend keys to send live activation emails.`
        );
      } else {
        setSavedNotice(
          `Activation link sent via Resend to ${inviteEmail.trim()} (${inviteRole}).`
        );
      }
      setInviteName("");
      setInviteEmail("");
    } finally {
      setInviting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[#6B7280]">
          Central admin profile, financial controls, and team/university access invites.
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
              <h2 className="text-base font-semibold text-[#111827]">
                {activeUser.fullName}
              </h2>
              <span className="rounded-md bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                Super Admin
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-[#6B7280]">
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
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E6F4EA] px-3 py-1 text-xs font-semibold text-[#137333]">
          <ShieldCheck className="size-3.5" />
          Full Platform Control
        </span>
      </div>

      {/* Invite Operations / University / Admin Users */}
      <form
        onSubmit={handleInviteStaff}
        className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4"
      >
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Invite Team &amp; University Users
          </h3>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Sends an email activation setup link via Resend so staff can choose their own password.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#374151]">
              Full Name *
            </label>
            <Input
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="e.g. Dr. Henrik Lindholm"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#374151]">
              Work Email *
            </label>
            <Input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="admissions@university.edu"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#374151]">
              Role
            </label>
            <select
              aria-label="Invite user role"
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(
                  e.target.value as "operation" | "university" | "master_admin"
                )
              }
              className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827]"
            >
              <option value="operation">Operations Team</option>
              <option value="university">University Admissions</option>
              <option value="master_admin">Super Admin</option>
            </select>
          </div>
          {inviteRole === "university" && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#374151]">
                University Scope
              </label>
              <select
                aria-label="University organization"
                value={inviteUniversityId}
                onChange={(e) => setInviteUniversityId(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827]"
              >
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={inviting}
            className="h-9 rounded-lg bg-[#6D28D9] px-4 text-sm font-medium text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            <UserPlus className="mr-1.5 size-4" />
            {inviting ? "Sending Invite..." : "Send Setup Invite"}
          </Button>
        </div>
      </form>

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#111827]">
          Financial &amp; Email Controls
        </h3>

        <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#111827]">
              Copy Central Audit on all outgoing Partner &amp; University emails
            </p>
            <p className="text-xs text-[#6B7280]">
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
            <p className="text-sm font-semibold text-[#111827]">
              Verify Partner Bank Details before marking commission Settled
            </p>
            <p className="text-xs text-[#6B7280]">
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
            className="h-9 rounded-lg bg-[#6D28D9] px-4 text-sm font-medium text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
