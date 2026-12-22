"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Search,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";

export type ConsoleRoleKey =
  | "master_admin"
  | "vendor"
  | "operation"
  | "university";

export interface WorkspaceNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

export interface WorkspaceSearchHit {
  title: string;
  subtitle: string;
  href: string;
}

interface RoleTheme {
  accentBg: string;
  accentHover: string;
  accentText: string;
  softBg: string;
  softBorder: string;
  softText: string;
  canvasBg: string;
  sidebarBg: string;
  sidebarHover: string;
  searchFocusBorder: string;
  badgeLabel: string;
}

export const CONSOLE_THEMES: Record<ConsoleRoleKey, RoleTheme> = {
  master_admin: {
    accentBg: "bg-[#6D28D9]",
    accentHover: "hover:bg-[#5B21B6]",
    accentText: "text-[#6D28D9]",
    softBg: "bg-[#F3E8FF]",
    softBorder: "border-[#DDD6FE]",
    softText: "text-[#5B21B6]",
    canvasBg: "bg-[#EDEAF6]",
    sidebarBg: "bg-[#F6F4FB]",
    sidebarHover: "hover:bg-[#E7E1F6]",
    searchFocusBorder: "focus-visible:border-[#6D28D9]",
    badgeLabel: "Super Admin",
  },
  vendor: {
    accentBg: "bg-[#1A73E8]",
    accentHover: "hover:bg-[#1557B0]",
    accentText: "text-[#1A73E8]",
    softBg: "bg-[#E8F0FE]",
    softBorder: "border-[#BFDBFE]",
    softText: "text-[#1967D2]",
    canvasBg: "bg-[#E5ECF4]",
    sidebarBg: "bg-[#F2F6FC]",
    sidebarHover: "hover:bg-[#DBEAFE]/70",
    searchFocusBorder: "focus-visible:border-[#1A73E8]",
    badgeLabel: "Partner",
  },
  operation: {
    accentBg: "bg-[#0F766E]",
    accentHover: "hover:bg-[#115E59]",
    accentText: "text-[#0F766E]",
    softBg: "bg-[#CCFBF1]",
    softBorder: "border-[#99F6E4]",
    softText: "text-[#0F766E]",
    canvasBg: "bg-[#E3F0EE]",
    sidebarBg: "bg-[#F2FAF8]",
    sidebarHover: "hover:bg-[#D4EEE9]",
    searchFocusBorder: "focus-visible:border-[#0F766E]",
    badgeLabel: "Operations",
  },
  university: {
    accentBg: "bg-[#B45309]",
    accentHover: "hover:bg-[#92400E]",
    accentText: "text-[#B45309]",
    softBg: "bg-[#FEF3C7]",
    softBorder: "border-[#FDE68A]",
    softText: "text-[#92400E]",
    canvasBg: "bg-[#F4EFE3]",
    sidebarBg: "bg-[#FAF7F0]",
    sidebarHover: "hover:bg-[#EFE6D2]",
    searchFocusBorder: "focus-visible:border-[#B45309]",
    badgeLabel: "University",
  },
};

function SidebarNav({
  role,
  brandIcon: BrandIcon,
  dashboardHref,
  primaryItems,
  secondaryItems = [],
  footerTitle,
  footerSubtitle,
  onNavigate,
}: {
  role: ConsoleRoleKey;
  brandIcon: React.ComponentType<{ className?: string }>;
  dashboardHref: string;
  primaryItems: WorkspaceNavItem[];
  secondaryItems?: WorkspaceNavItem[];
  footerTitle: string;
  footerSubtitle: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const theme = CONSOLE_THEMES[role];

  function isItemActive(item: WorkspaceNavItem) {
    const prefixes = item.matchPrefixes ?? [item.href];
    const hasExactChild = [...primaryItems, ...secondaryItems].some(
      (other) =>
        other.href !== item.href &&
        other.href.startsWith(`${item.href}/`) &&
        pathname.startsWith(other.href)
    );
    if (hasExactChild) return false;
    return prefixes.some(
      (p) => pathname === p || (p !== dashboardHref && pathname.startsWith(`${p}/`))
    );
  }

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r border-[#CBD5E1] text-[#0F172A] select-none",
        theme.sidebarBg
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center gap-2.5 border-b border-[#CBD5E1] bg-white px-4">
        <div
          className={cn(
            "flex size-8 items-center justify-center rounded-xl text-white shadow-2xs",
            theme.accentBg
          )}
        >
          <BrandIcon className="size-4" />
        </div>
        <Link
          href={dashboardHref}
          onClick={onNavigate}
          className="text-sm font-semibold tracking-tight text-[#0F172A]"
        >
          GEA-SK{" "}
          <span className={cn("text-xs font-semibold", theme.accentText)}>
            {theme.badgeLabel}
          </span>
        </Link>
      </div>

      {/* Gmail-Style Navigation Pills */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <nav className="space-y-1">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[13.5px] transition-colors",
                  active
                    ? cn(theme.accentBg, "font-semibold text-white shadow-xs")
                    : cn(
                        "font-medium text-[#1E293B] hover:text-[#0F172A]",
                        theme.sidebarHover
                      )
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-white" : "text-[#475569]"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {secondaryItems.length > 0 && (
          <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
            <p className="px-3.5 pb-1 text-xs font-medium text-[#64748B]">
              More
            </p>
            {secondaryItems.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-full px-3.5 py-2 text-[13px] transition-colors",
                    active
                      ? cn(theme.softBg, theme.softText, "font-semibold")
                      : cn(
                          "font-medium text-[#334155] hover:text-[#0F172A]",
                          theme.sidebarHover
                        )
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active ? theme.accentText : "text-[#475569]"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Console Footer Badge */}
      <div className="border-t border-[#CBD5E1] bg-white px-4 py-3 text-xs">
        <p className="font-semibold text-[#0F172A]">{footerTitle}</p>
        <p className="mt-0.5 text-xs text-[#475569]">{footerSubtitle}</p>
      </div>
    </div>
  );
}

export function WorkspaceShell({
  role,
  brandIcon,
  dashboardHref,
  primaryItems,
  secondaryItems = [],
  footerTitle,
  footerSubtitle,
  searchPlaceholder,
  getSearchHits,
  userDisplayName,
  userSubtitle,
  userEmail,
  avatarInitials,
  children,
}: {
  role: ConsoleRoleKey;
  brandIcon: React.ComponentType<{ className?: string }>;
  dashboardHref: string;
  primaryItems: WorkspaceNavItem[];
  secondaryItems?: WorkspaceNavItem[];
  footerTitle: string;
  footerSubtitle: string;
  searchPlaceholder: string;
  getSearchHits: (query: string) => WorkspaceSearchHit[];
  userDisplayName: string;
  userSubtitle: string;
  userEmail: string;
  avatarInitials: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { activeRole, setActiveRole } = useRoleContext();
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useCrmStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const theme = CONSOLE_THEMES[role];

  useEffect(() => {
    if (activeRole !== role) {
      setActiveRole(role);
    }
  }, [activeRole, role, setActiveRole]);

  const roleNotifications = useMemo(
    () => notifications.filter((n) => n.targetRoles.includes(role)),
    [notifications, role]
  );

  const unreadNotifications = useMemo(
    () => roleNotifications.filter((n) => !n.readByRoles.includes(role)),
    [roleNotifications, role]
  );

  const searchHits = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return getSearchHits(q).slice(0, 6);
  }, [getSearchHits, searchQuery]);

  return (
    <div className={cn("min-h-screen flex text-[#0F172A]", theme.canvasBg)}>
      {/* Desktop Left Sidebar */}
      <aside className={cn("hidden lg:block w-64 shrink-0", theme.sidebarBg)}>
        <div className="sticky top-0 h-screen">
          <SidebarNav
            role={role}
            brandIcon={brandIcon}
            dashboardHref={dashboardHref}
            primaryItems={primaryItems}
            secondaryItems={secondaryItems}
            footerTitle={footerTitle}
            footerSubtitle={footerSubtitle}
          />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Gmail-Inspired Clean Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#CBD5E1] bg-white px-4 sm:px-6 shadow-xs">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label={`Open ${theme.badgeLabel} navigation`}
                className="inline-flex size-9 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E2E8F0]/60 lg:hidden cursor-pointer"
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className={cn("w-64 p-0", theme.sidebarBg)}>
                <SheetHeader className="sr-only">
                  <SheetTitle>{theme.badgeLabel} Navigation</SheetTitle>
                </SheetHeader>
                <SidebarNav
                  role={role}
                  brandIcon={brandIcon}
                  dashboardHref={dashboardHref}
                  primaryItems={primaryItems}
                  secondaryItems={secondaryItems}
                  footerTitle={footerTitle}
                  footerSubtitle={footerSubtitle}
                  onNavigate={() => setMobileOpen(false)}
                />
              </SheetContent>
            </Sheet>

            {/* Gmail-Style Rounded Search Input */}
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#475569]" />
              <Input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className={cn(
                  "h-9.5 rounded-full border-[#CBD5E1] bg-[#F1F5F9] pl-10 text-sm focus-visible:bg-white",
                  theme.searchFocusBorder
                )}
              />
              {searchFocused && searchHits.length > 0 && (
                <div className="absolute top-11 left-0 z-40 w-full rounded-2xl border border-[#CBD5E1] bg-white py-1.5 shadow-lg">
                  {searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.href}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        router.push(hit.href);
                        setSearchQuery("");
                      }}
                      className="flex w-full flex-col px-4 py-2 text-left hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {hit.title}
                      </span>
                      <span className="text-xs text-[#475569]">
                        {hit.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:block">
              <RoleSwitcher compact />
            </div>

            {/* Centralized Notification Bell Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Notifications"
                className="relative inline-flex size-9 items-center justify-center rounded-full text-[#334155] hover:bg-[#F1F5F9] focus-visible:outline-none cursor-pointer"
              >
                <Bell className="size-4.5" />
                {unreadNotifications.length > 0 && (
                  <span
                    className={cn(
                      "absolute top-1 right-1 inline-flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-white",
                      theme.accentBg
                    )}
                  >
                    {unreadNotifications.length}
                  </span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-80 rounded-2xl border border-[#CBD5E1] bg-white p-0 shadow-xl overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Notifications ({unreadNotifications.length} new)
                  </span>
                  {unreadNotifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead(role)}
                      className={cn(
                        "inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer",
                        theme.accentText
                      )}
                    >
                      <CheckCheck className="size-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                  {roleNotifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-[#475569]">
                      No notifications yet.
                    </p>
                  ) : (
                    roleNotifications.slice(0, 8).map((n) => {
                      const isUnread = !n.readByRoles.includes(role);
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id, role);
                            router.push(n.href);
                          }}
                          className={cn(
                            "w-full px-4 py-3 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer",
                            isUnread ? theme.softBg : "bg-white"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0F172A]">
                              {n.title}
                            </span>
                            {isUnread && (
                              <span
                                className={cn(
                                  "size-2 rounded-full shrink-0",
                                  theme.accentBg
                                )}
                              />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#475569] leading-snug">
                            {n.message}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 hover:bg-[#F1F5F9] focus-visible:outline-none cursor-pointer">
                <Avatar className="size-8">
                  <AvatarFallback
                    className={cn(
                      "text-xs font-semibold text-white",
                      theme.accentBg
                    )}
                  >
                    {avatarInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {userDisplayName}
                  </span>
                  <span className="text-[11px] text-[#475569]">
                    {userSubtitle}
                  </span>
                </div>
                <ChevronDown className="hidden md:inline size-3.5 text-[#475569]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5">
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {userDisplayName}
                  </p>
                  <p className="text-xs text-[#475569]">{userSubtitle}</p>
                  <p className="text-xs text-[#475569]">{userEmail}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/login")}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#DC2626] cursor-pointer"
                >
                  <LogOut className="size-3.5" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
