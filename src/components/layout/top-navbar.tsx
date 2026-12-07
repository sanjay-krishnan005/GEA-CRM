"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  LogOut,
  Menu,
  Search,
  Settings,
} from "lucide-react";
import { ROLE_NAVIGATION } from "@/config/navigation";
import { ROLE_METADATA } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_NOTIFICATIONS } from "@/features/audit/mock-audit";
import { BrandLogo } from "@/components/common/logo";
import { RelativeTime } from "@/components/common/relative-time";
import { NavIcon } from "@/components/layout/nav-icon";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export function TopNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeRole, activeUser } = useRoleContext();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const roleMeta = ROLE_METADATA[activeRole];
  const navItems = ROLE_NAVIGATION[activeRole];
  const primaryNav = navItems.filter((item) => item.primary);
  const secondaryNav = navItems.filter((item) => !item.primary);

  const notifications = useMemo(
    () => MOCK_NOTIFICATIONS.filter((item) => item.role === activeRole),
    [activeRole]
  );
  const unreadCount = notifications.filter((item) => item.unread).length;

  const settingsHref =
    activeRole === "master_admin"
      ? "/admin/settings"
      : activeRole === "vendor"
        ? "/vendor/profile"
        : activeRole === "sub_vendor"
          ? "/sub-vendor/profile"
          : "/verification/profile";

  const notificationsHref =
    activeRole === "master_admin"
      ? "/admin/notifications"
      : activeRole === "vendor"
        ? "/vendor/notifications"
        : activeRole === "sub_vendor"
          ? "/sub-vendor/notifications"
          : "/verification/notifications";

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const visibleApps =
      activeRole === "vendor"
        ? MOCK_APPLICATIONS.filter((a) => a.vendorId === "vnd-001")
        : activeRole === "sub_vendor"
          ? MOCK_APPLICATIONS.filter((a) => a.assignedSubVendorId === "sub-01")
          : activeRole === "c_verification"
            ? MOCK_APPLICATIONS.filter(
                (a) => a.assignedReviewerId !== undefined && a.status !== "Draft"
              )
            : MOCK_APPLICATIONS;

    return visibleApps
      .filter((app) => {
        if (!q) return true;
        if (activeRole === "c_verification") {
          // Strict confidentiality: never match or display vendor identity in C Verification search
          return (
            app.applicationId.toLowerCase().includes(q) ||
            app.anonymizedRef.toLowerCase().includes(q) ||
            app.title.toLowerCase().includes(q) ||
            app.businessCategory.toLowerCase().includes(q)
          );
        }
        return (
          app.applicationId.toLowerCase().includes(q) ||
          app.title.toLowerCase().includes(q) ||
          app.vendorCompanyName.toLowerCase().includes(q)
        );
      })
      .slice(0, 5);
  }, [activeRole, searchQuery]);

  function getSearchResultTarget(): string {
    if (activeRole === "master_admin") return "/admin/applications";
    if (activeRole === "vendor") return "/vendor/applications";
    if (activeRole === "sub_vendor") return "/sub-vendor/assigned-applications";
    return "/verification/assigned-applications";
  }

  return (
    <header className="crm-header sticky top-0 z-40 w-full">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-6 lg:px-8">
        {/* Left: Mobile Drawer Trigger + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex size-8 sm:size-9 items-center justify-center rounded-xl border border-[#E8E8E6] bg-white text-[#171717] hover:bg-[#F5F5F3] lg:hidden"
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] bg-[#F7F7F5] p-0">
              <SheetHeader className="border-b border-[#E8E8E6] bg-white px-5 py-4">
                <SheetTitle className="text-left">
                  <BrandLogo href={roleMeta.dashboardPath} />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-5 p-4 overflow-y-auto">
                <div className="rounded-2xl border border-[#E8E8E6] bg-white p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Active Role Workspace
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#171717]">
                    {roleMeta.label}
                  </p>
                  <p className="text-xs text-[#777777]">{activeUser.organizationName}</p>
                </div>

                <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
                  {navItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== roleMeta.dashboardPath &&
                        pathname.startsWith(item.href));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-[#171717] text-white"
                            : "text-[#555553] hover:bg-white hover:text-[#171717]"
                        )}
                      >
                        <NavIcon name={item.icon} className="size-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="border-t border-[#E8E8E6] pt-4">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#777777] hover:bg-white hover:text-[#171717]"
                  >
                    <LogOut className="size-4" />
                    Sign out to Login
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <BrandLogo href={roleMeta.dashboardPath} />
        </div>

        {/* Center: Clean Horizontal Navigation Pill */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 rounded-full border border-[#E8E8E6] bg-[#F7F7F5]/90 p-1"
        >
          {primaryNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== roleMeta.dashboardPath &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 xl:px-3.5 py-1.5 text-[13px] font-medium transition-all whitespace-nowrap",
                  isActive
                    ? "bg-[#171717] text-white shadow-xs"
                    : "text-[#555553] hover:bg-white hover:text-[#171717]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Search, Notifications, Settings, Role Switcher, Profile */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search CRM"
            className="inline-flex size-8 sm:size-9 2xl:w-auto 2xl:px-3 items-center justify-center gap-2 rounded-full border border-[#E8E8E6] bg-white/90 text-xs text-[#777777] transition-colors hover:bg-[#F7F7F5] hover:text-[#171717] cursor-pointer"
          >
            <Search className="size-3.5 shrink-0" />
            <span className="hidden 2xl:inline whitespace-nowrap">Search ID or case...</span>
          </button>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open notifications"
              className="relative inline-flex size-8 sm:size-9 items-center justify-center rounded-full border border-[#E8E8E6] bg-white/90 text-[#171717] transition-colors hover:bg-[#F7F7F5] focus-visible:outline-none cursor-pointer"
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-[#315FB8] ring-2 ring-white" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-semibold text-[#171717]">
                  Notifications
                </span>
                <span className="rounded-full bg-[#E6EEFF] px-2 py-0.5 text-[11px] font-medium text-[#315FB8]">
                  {unreadCount} new
                </span>
              </div>
              <DropdownMenuSeparator />
              <div className="max-h-72 space-y-1 overflow-y-auto py-1">
                {notifications.map((note) => (
                  <DropdownMenuItem
                    key={note.id}
                    onClick={() => router.push(note.href)}
                    className="flex flex-col items-start gap-0.5 rounded-xl px-2.5 py-2 cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#171717] line-clamp-1">
                        {note.title}
                      </span>
                      {note.unread && (
                        <span className="size-1.5 shrink-0 rounded-full bg-[#315FB8]" />
                      )}
                    </div>
                    <span className="text-[11px] leading-snug text-[#777777] line-clamp-2">
                      {note.description}
                    </span>
                    <span className="text-[10px] text-[#999996]">
                      <RelativeTime timestamp={note.timestamp} />
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push(notificationsHref)}
                className="justify-center rounded-xl py-1.5 text-xs font-medium text-[#171717] cursor-pointer"
              >
                View all notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href={settingsHref}
            aria-label="Settings and profile"
            className="hidden sm:inline-flex size-9 items-center justify-center rounded-full border border-[#E8E8E6] bg-white/90 text-[#171717] transition-colors hover:bg-[#F7F7F5]"
          >
            <Settings className="size-4" />
          </Link>

          <RoleSwitcher />

          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="User profile menu"
              className="inline-flex items-center gap-2 rounded-full border border-[#E8E8E6] bg-white/90 p-0.5 sm:p-1 2xl:pr-2.5 transition-colors hover:bg-[#F7F7F5] focus-visible:outline-none cursor-pointer"
            >
              <Avatar className="size-6 sm:size-7">
                <AvatarFallback className="bg-[#171717] text-[10px] sm:text-[11px] font-semibold text-white">
                  {activeUser.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden 2xl:inline text-xs font-medium text-[#171717] whitespace-nowrap">
                {activeUser.fullName}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
              <div className="px-2.5 py-2">
                <p className="text-xs font-semibold text-[#171717]">
                  {activeUser.fullName}
                </p>
                <p className="text-[11px] text-[#777777]">{activeUser.email}</p>
                <p className="mt-1 text-[11px] font-medium text-[#315FB8]">
                  {roleMeta.label} · {activeUser.organizationName}
                </p>
              </div>
              <DropdownMenuSeparator />
              {secondaryNav.map((item) => (
                <DropdownMenuItem
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs cursor-pointer",
                    pathname.startsWith(item.href) &&
                      "bg-[#F2F2F0] font-semibold text-[#171717]"
                  )}
                >
                  <NavIcon name={item.icon} className="size-3.5 text-[#777777]" />
                  {item.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push("/login")}
                className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs text-[#B42318] cursor-pointer"
              >
                <LogOut className="size-3.5" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Global Role-Scoped Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-lg rounded-2xl bg-white p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#171717]">
              Quick Search ({roleMeta.label})
            </DialogTitle>
            <DialogDescription className="text-xs text-[#777777]">
              {activeRole === "c_verification"
                ? "Search assigned anonymized references and GEA application IDs."
                : "Search applications by GEA ID, title, or company."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. GEA-2026-000001..."
              className="h-10 rounded-xl border-[#E8E8E6]"
            />
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#777777]">
                  No matching records in your current role scope.
                </p>
              ) : (
                searchResults.map((item) => (
                  <Button
                    key={item.applicationId}
                    variant="ghost"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(getSearchResultTarget());
                    }}
                    className="h-auto w-full justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#F4F4F2]"
                  >
                    <div className="flex flex-col items-start">
                      <span className="font-mono text-xs font-semibold text-[#171717]">
                        {item.applicationId}
                        {activeRole === "c_verification"
                          ? ` · ${item.anonymizedRef}`
                          : ""}
                      </span>
                      <span className="text-xs text-[#777777]">
                        {activeRole === "c_verification"
                          ? `${item.title} (${item.businessCategory})`
                          : `${item.vendorCompanyName} — ${item.title}`}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#555553]">
                      {item.status}
                    </span>
                  </Button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
