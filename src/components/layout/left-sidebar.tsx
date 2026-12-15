"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Eye, Plus, ShieldCheck } from "lucide-react";
import { ROLE_NAVIGATION } from "@/config/navigation";
import { ROLE_METADATA } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import { NavIcon } from "@/components/layout/nav-icon";
import { cn } from "cn";

export function LeftSidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { activeRole, activeUser } = useRoleContext();

  const roleMeta = ROLE_METADATA[activeRole];
  const navItems = ROLE_NAVIGATION[activeRole];
  const primaryNav = navItems.filter((item) => item.primary);
  const secondaryNav = navItems.filter((item) => !item.primary);

  const primaryAction =
    activeRole === "master_admin"
      ? { label: "Add Vendor", href: "/admin/vendors/new" }
      : activeRole === "vendor"
        ? { label: "Create Application", href: "/vendor/applications/new" }
        : activeRole === "c_verification"
          ? { label: "Review Queue", href: "/verification/assigned-applications" }
          : null;

  return (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div className="space-y-4">
        {/* Primary Action Pill CTA (Google Drive / Workspace compose style) */}
        {primaryAction ? (
          <Link
            href={primaryAction.href}
            onClick={onNavigate}
            className="inline-flex h-11 items-center gap-2.5 rounded-2xl border border-[#DADCE0] bg-white px-4 text-sm font-medium text-[#1F1F1F] shadow-[0_1px_3px_rgba(60,64,67,0.14)] transition-all hover:bg-[#F1F3F4] hover:shadow-[0_2px_6px_rgba(60,64,67,0.18)]"
          >
            <Plus className="size-4 text-[#1A73E8]" />
            <span>{primaryAction.label}</span>
          </Link>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-2 text-xs font-semibold text-[#1967D2]">
            <Eye className="size-3.5 shrink-0" />
            <span>View-Only Access</span>
          </div>
        )}

        {/* Primary Navigation Links */}
        <nav aria-label="Workspace Navigation" className="space-y-1">
          {primaryNav.map((item) => {
            const hasMoreSpecificMatch = primaryNav.some(
              (other) =>
                other.href !== item.href &&
                other.href.startsWith(item.href) &&
                pathname.startsWith(other.href)
            );
            const isActive =
              pathname === item.href ||
              (!hasMoreSpecificMatch &&
                item.href !== roleMeta.dashboardPath &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-[#E8F0FE] font-semibold text-[#1967D2]"
                    : "text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#1F1F1F]"
                )}
              >
                <NavIcon
                  name={item.icon}
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-[#1967D2]" : "text-[#5F6368]"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Secondary Navigation Links */}
        {secondaryNav.length > 0 && (
          <div className="border-t border-[#E8EAED] pt-3">
            <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5F6368]">
              Workspace
            </p>
            <nav aria-label="Secondary Navigation" className="space-y-1">
              {secondaryNav.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors",
                      isActive
                        ? "bg-[#E8F0FE] font-semibold text-[#1967D2]"
                        : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#1F1F1F]"
                    )}
                  >
                    <NavIcon
                      name={item.icon}
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-[#1967D2]" : "text-[#5F6368]"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Bottom Workspace Role Card */}
      <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F]">
          <ShieldCheck className="size-3.5 text-[#1A73E8] shrink-0" />
          <span className="truncate">{roleMeta.label}</span>
        </div>
        <p className="mt-1 truncate text-[11px] text-[#5F6368]">
          {activeUser.organizationName}
        </p>
      </div>
    </div>
  );
}

export function LeftSidebar() {
  return (
    <aside className="hidden lg:block w-60 xl:w-64 shrink-0 border-r border-[#E8EAED] bg-white">
      <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <LeftSidebarContent />
      </div>
    </aside>
  );
}
