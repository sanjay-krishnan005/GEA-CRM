"use client";

import React, { useState } from "react";
import { Building2, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { ROLE_METADATA } from "@/config/roles";
import { MOCK_VENDORS } from "@/features/vendors/mock-vendors";
import { PageHeader } from "@/components/common/page-header";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { VendorLedgerPanel } from "@/components/common/vendor-ledger-panel";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { UserRole } from "@/types/crm";

export function ProfileView({
  role,
  title = "Profile & Commissions",
}: {
  role: UserRole;
  title?: string;
}) {
  const meta = ROLE_METADATA[role];
  const user = meta.defaultUser;
  const currentVendor = MOCK_VENDORS[0];
  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    MOCK_VENDORS[0].id
  );
  const selectedAdminVendor =
    MOCK_VENDORS.find((v) => v.id === selectedVendorId) ?? MOCK_VENDORS[0];

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        description={
          role === "master_admin"
            ? "Edit vendor & distributor details, track direct/distributed commissions, and export or import Excel sheets."
            : role === "vendor"
              ? "Edit your contact & bank details and manage your university commission records."
              : "Account overview and role information."
        }
      />

      {/* Compact Account Strip */}
      <div className="crm-card flex flex-wrap items-center justify-between gap-4 rounded-xl px-5 py-4">
        <div className="flex items-center gap-3.5">
          <Avatar className="size-10">
            <AvatarFallback
              className={
                role === "master_admin"
                  ? "bg-[#6D28D9] text-xs font-semibold text-white"
                  : "bg-[#1A73E8] text-xs font-semibold text-white"
              }
            >
              {user.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-[#1F1F1F]">
                {user.fullName}
              </h2>
              {role === "master_admin" ? (
                <span className="rounded-full border border-[#DDD6FE] bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                  {meta.label}
                </span>
              ) : (
                <NeutralToneBadge label={meta.label} tone="info" />
              )}
              <NeutralToneBadge label={user.status} tone="success" />
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[#5F6368]">
              <span className="inline-flex items-center gap-1">
                <Mail className="size-3" /> {user.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="size-3" /> {user.organizationName}
              </span>
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#5F6368]">
          <UserCheck className="size-3.5 text-[#137333]" />
          Verified Session
        </span>
      </div>

      {/* Vendor Profile (Direct Vendor Excel Format) */}
      {role === "vendor" && (
        <VendorLedgerPanel vendor={currentVendor} viewMode="vendor" />
      )}

      {/* Admin Profile (Vendor + Distributor Excel Format) */}
      {role === "master_admin" && (
        <div className="space-y-4">
          <div className="crm-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F]">
              <Building2 className="size-4 text-[#6D28D9]" />
              Select Vendor Profile:
            </div>
            <select
              aria-label="Select vendor profile"
              value={selectedAdminVendor.id}
              onChange={(e) => setSelectedVendorId(e.target.value)}
              className="h-9 min-w-[240px] rounded-lg border border-[#DADCE0] bg-white px-3 text-xs font-medium text-[#1F1F1F]"
            >
              {MOCK_VENDORS.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.companyName} ({vendor.vendorCode})
                </option>
              ))}
            </select>
          </div>

          <VendorLedgerPanel
            key={selectedAdminVendor.id}
            vendor={selectedAdminVendor}
            viewMode="admin"
          />
        </div>
      )}
    </div>
  );
}
