"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { isSupabaseConfigured } from "@/lib/supabase/client";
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
  topBarBorder: string;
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
    topBarBorder: "border-t-2 border-t-[#6D28D9]",
    softBg: "bg-[#F5F3FF]",
    softBorder: "border-[#DDD6FE]",
    softText: "text-[#5B21B6]",
    canvasBg: "bg-[#F8FAFC]",
    sidebarBg: "bg-white",
    sidebarHover: "hover:bg-[#F3F4F6]",
    searchFocusBorder: "focus-visible:border-[#6D28D9]",
    badgeLabel: "Super Admin",
  },
  vendor: {
    accentBg: "bg-[#1A73E8]",
    accentHover: "hover:bg-[#1557B0]",
    accentText: "text-[#1A73E8]",
    topBarBorder: "border-t-2 border-t-[#1A73E8]",
    softBg: "bg-[#E8F0FE]",
    softBorder: "border-[#D2E3FC]",
    softText: "text-[#174EA6]",
    canvasBg: "bg-[#F8FAFC]",
    sidebarBg: "bg-white",
    sidebarHover: "hover:bg-[#F3F4F6]",
    searchFocusBorder: "focus-visible:border-[#1A73E8]",
    badgeLabel: "Partner",
  },
  operation: {
    accentBg: "bg-[#0F766E]",
    accentHover: "hover:bg-[#115E59]",
    accentText: "text-[#0F766E]",
    topBarBorder: "border-t-2 border-t-[#0F766E]",
    softBg: "bg-[#ECFDF5]",
    softBorder: "border-[#A7F3D0]",
    softText: "text-[#065F46]",
    canvasBg: "bg-[#F8FAFC]",
    sidebarBg: "bg-white",
    sidebarHover: "hover:bg-[#F3F4F6]",
    searchFocusBorder: "focus-visible:border-[#0F766E]",
    badgeLabel: "Operations",
  },
  university: {
    accentBg: "bg-[#9A5B13]",
    accentHover: "hover:bg-[#7C470D]",
    accentText: "text-[#9A5B13]",
    topBarBorder: "border-t-2 border-t-[#B45309]",
    softBg: "bg-[#FFFBEB]",
    softBorder: "border-[#FDE68A]",
    softText: "text-[#92400E]",
    canvasBg: "bg-[#F8FAFC]",
    sidebarBg: "bg-white",
    sidebarHover: "hover:bg-[#F3F4F6]",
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
        "flex h-full flex-col border-r border-[#E5E7EB] text-[#111827] select-none",
        theme.sidebarBg,
        theme.topBarBorder
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between gap-2 border-b border-[#E5E7EB] px-4">
        <Link
          href={dashboardHref}
          onClick={onNavigate}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div
            className={cn(
              "flex size-7 items-center justify-center rounded-lg text-white shrink-0",
              theme.accentBg
            )}
          >
            <BrandIcon className="size-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#111827] truncate">
            GEA-SK
          </span>
        </Link>
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 text-[11px] font-medium shrink-0",
            theme.softBg,
            theme.softBorder,
            theme.softText
          )}
        >
          {theme.badgeLabel}
        </span>
      </div>

      {/* Clean Workspace Navigation */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3.5 space-y-5">
        <nav className="space-y-0.5">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
                  active
                    ? cn(theme.softBg, theme.softText, "font-semibold")
                    : cn(
                        "font-medium text-[#4B5563] hover:text-[#111827]",
                        theme.sidebarHover
                      )
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? theme.accentText : "text-[#6B7280]"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {secondaryItems.length > 0 && (
          <div className="border-t border-[#F3F4F6] pt-3 space-y-0.5">
            <p className="px-3 pb-1 text-[11px] font-medium text-[#9CA3AF]">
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
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
                    active
                      ? cn(theme.softBg, theme.softText, "font-semibold")
                      : cn(
                          "font-medium text-[#4B5563] hover:text-[#111827]",
                          theme.sidebarHover
                        )
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active ? theme.accentText : "text-[#6B7280]"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Quiet Workspace Footer */}
      <div className="border-t border-[#E5E7EB] px-4 py-3 text-xs">
        <p className="font-medium text-[#111827] truncate">{footerTitle}</p>
        <p className="mt-0.5 text-[11px] text-[#6B7280] truncate">{footerSubtitle}</p>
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
  const { activeRole, isLiveAuth, isAuthLoading, setActiveRole, signOut } =
    useRoleContext();
  const {
    notifications,
    isStoreLoading,
    syncError,
    clearSyncError,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCrmStore();
  const isInitialLiveLoad =
    isSupabaseConfigured() && (isAuthLoading || (isLiveAuth && isStoreLoading));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const theme = CONSOLE_THEMES[role];

  useEffect(() => {
    if (!isLiveAuth && activeRole !== role) {
      setActiveRole(role);
    }
  }, [activeRole, isLiveAuth, role, setActiveRole]);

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
      <aside className={cn("hidden lg:block w-60 shrink-0", theme.sidebarBg)}>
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
        <header className={cn("sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 sm:px-6", theme.topBarBorder)}>
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label={`Open ${theme.badgeLabel} navigation`}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F3F4F6] lg:hidden cursor-pointer"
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
                  "h-9 rounded-lg border-[#E5E7EB] bg-[#F3F4F6]/80 pl-10 text-sm focus-visible:bg-white",
                  theme.searchFocusBorder
                )}
              />
              {searchFocused && searchHits.length > 0 && (
                <div className="absolute top-10.5 left-0 z-40 w-full rounded-xl border border-[#E5E7EB] bg-white py-1.5 shadow-md">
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
                className="w-80 rounded-xl border border-[#E5E7EB] bg-white p-0 shadow-lg overflow-hidden"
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
                    {isInitialLiveLoad && !userDisplayName
                      ? "Loading..."
                      : userDisplayName}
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
                  onClick={async () => {
                    await signOut();
                    router.push("/login");
                  }}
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
          <div className="relative mx-auto w-full max-w-[1320px]">
            {isInitialLiveLoad && (
              <div
                aria-busy="true"
                className={cn(
                  "absolute inset-0 z-10 space-y-5 animate-pulse",
                  theme.canvasBg
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-6 w-48 rounded-md bg-[#E2E8F0]" />
                    <div className="h-4 w-72 rounded-md bg-[#E2E8F0]/70" />
                  </div>
                  <div className="h-9 w-36 rounded-lg bg-[#E2E8F0]" />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[0, 1, 2, 3].map((k) => (
                    <div
                      key={k}
                      className="h-20 rounded-xl border border-[#E5E7EB] bg-white p-4"
                    >
                      <div className="h-3 w-20 rounded bg-[#E2E8F0]" />
                      <div className="mt-3 h-6 w-12 rounded bg-[#E2E8F0]" />
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-3">
                  <div className="h-4 w-36 rounded bg-[#E2E8F0]" />
                  {[0, 1, 2, 3].map((row) => (
                    <div
                      key={row}
                      className="h-12 w-full rounded-lg bg-[#F1F5F9]"
                    />
                  ))}
                </div>
              </div>
            )}
            <div
              className={
                isInitialLiveLoad
                  ? "opacity-0 pointer-events-none select-none"
                  : undefined
              }
            >
              {syncError && (
                <div
                  role="alert"
                  className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="size-4 shrink-0 text-[#DC2626]" />
                    <span className="truncate">{syncError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearSyncError}
                    aria-label="Dismiss error"
                    className="rounded-lg p-1 text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer shrink-0"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
