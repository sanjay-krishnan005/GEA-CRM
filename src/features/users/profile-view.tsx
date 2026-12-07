"use client";

import { Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { ROLE_METADATA } from "@/config/roles";
import { ROLE_PERMISSIONS } from "@/lib/permissions/rbac";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserRole } from "@/types/crm";

export function ProfileView({
  role,
  title = "Account & Profile",
}: {
  role: UserRole;
  title?: string;
}) {
  const meta = ROLE_METADATA[role];
  const user = meta.defaultUser;
  const permissions = ROLE_PERMISSIONS[role];

  const permissionItems = [
    { label: "View Vendor Identities", allowed: permissions.canViewVendorIdentity },
    { label: "View Reviewer Identities", allowed: permissions.canViewReviewerIdentity },
    { label: "Access Original Unredacted Documents", allowed: permissions.canViewOriginalDocuments },
    { label: "Access Payment Records", allowed: permissions.canViewPaymentRecords },
    { label: "Create Sub-vendors", allowed: permissions.canCreateSubVendors },
    { label: "Issue Verification Decisions", allowed: permissions.canIssueVerificationDecision },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="View your account details and what your role is allowed to access."
        badgeText={meta.label}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="crm-card rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="bg-[#171717] text-base font-semibold text-white">
                {user.avatarInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-base font-semibold text-[#171717]">
                {user.fullName}
              </h2>
              <p className="text-xs text-[#777777]">{user.organizationName}</p>
              <div className="mt-1.5">
                <NeutralToneBadge label={meta.label} tone="info" />
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E8E8E6] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#777777]">
                <Mail className="size-3.5" /> Email
              </span>
              <span className="font-medium text-[#171717]">{user.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#777777]">
                <UserCheck className="size-3.5" /> Account Status
              </span>
              <NeutralToneBadge label={user.status} tone="success" />
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#777777]">
                <ShieldCheck className="size-3.5" /> Session Type
              </span>
              <span className="text-[#777777]">Preview Mode</span>
            </div>
          </div>
        </div>

        <div className="crm-card rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-[#171717]" />
            <h2 className="text-base font-semibold text-[#171717]">
              What You Can Access
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#777777]">
            Permissions are kept separate for each role to protect vendor and reviewer privacy.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {permissionItems.map((perm) => (
              <div
                key={perm.label}
                className="flex items-center justify-between rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-[#171717]">{perm.label}</span>
                <NeutralToneBadge
                  label={perm.allowed ? "Permitted" : "Restricted"}
                  tone={perm.allowed ? "success" : "neutral"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
