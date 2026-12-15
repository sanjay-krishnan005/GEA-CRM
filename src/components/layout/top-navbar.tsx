"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Search, Settings } from "lucide-react";
import { ROLE_NAVIGATION } from "@/config/navigation";
import { ROLE_METADATA } from "@/config/roles";
import { useRoleContext } from "@/features/authentication/role-context";
import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { MOCK_NOTIFICATIONS } from "@/features/audit/mock-audit";
import { BrandLogo } from "@/components/common/logo";
import { RelativeTime } from "@/components/common/relative-time";
import { LeftSidebarContent } from "@/components/layout/left-sidebar";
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
        : activeRole === "read_master"
          ? "/read-master/dashboard"
          : "/verification/profile";

  const notificationsHref =
    activeRole === "master_admin"
      ? "/admin/notifications"
      : activeRole === "vendor"
        ? "/vendor/notifications"
        : activeRole === "read_master"
          ? "/read-master/dashboard"
          : "/verification/notifications";

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const visibleApps =
      activeRole === "vendor"
        ? MOCK_APPLICATIONS.filter((a) => a.vendorId === "vnd-001")
        : activeRole === "c_verification"
          ? MOCK_APPLICATIONS.filter(
              (a) => a.assignedReviewerId !== undefined && a.status !== "Draft"
            )
          : MOCK_APPLICATIONS;

    return visibleApps
      .filter((app) => {
        if (!q) return true;
        if (activeRole === "c_verification") {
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
    if (activeRole === "read_master") return "/read-master/dashboard";
    if (activeRole === "vendor") return "/vendor/applications";
    return "/verification/assigned-applications";
  }

  return (
    <header className="crm-header sticky top-0 z-40 w-full overflow-x-clip">
      <div className="flex h-16 items-center justify-between gap-1.5 px-2.5 sm:gap-3 sm:px-5 lg:px-6">
        {/* Left: Hamburger (Mobile) + Brand */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink lg:w-56">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex size-8 sm:size-9 shrink-0 items-center justify-center rounded-full text-[#3C4043] hover:bg-[#F1F3F4] lg:hidden cursor-pointer"
            >
              <Menu className="size-4 sm:size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[290px] bg-white p-0">
              <SheetHeader className="border-b border-[#E8EAED] px-5 py-4">
                <SheetTitle className="text-left">
                  <BrandLogo href={roleMeta.dashboardPath} />
                </SheetTitle>
              </SheetHeader>
              <div className="h-[calc(100vh-4.5rem)] overflow-y-auto">
                <LeftSidebarContent onNavigate={() => setMobileOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <BrandLogo href={roleMeta.dashboardPath} />
        </div>

        {/* Center-Left: Google-style rounded search bar */}
        <div className="hidden md:flex flex-1 max-w-xl">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 w-full items-center gap-3 rounded-full border border-transparent bg-[#F1F3F4] px-4 text-left text-xs text-[#5F6368] transition-all hover:bg-[#E8EAED]/80 focus-visible:bg-white focus-visible:border-[#DADCE0] focus-visible:shadow-sm cursor-pointer"
          >
            <Search className="size-4 shrink-0 text-[#5F6368]" />
            <span className="truncate">
              {activeRole === "c_verification"
                ? "Search anonymized case reference or GEA ID..."
                : "Search applications, vendors, or GEA ID..."}
            </span>
          </button>
        </div>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search CRM"
            className="inline-flex md:hidden size-8 sm:size-9 items-center justify-center rounded-full text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#1F1F1F] cursor-pointer"
          >
            <Search className="size-4" />
          </button>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open notifications"
              className="relative inline-flex size-8 sm:size-9 items-center justify-center rounded-full text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#1F1F1F] focus-visible:outline-none cursor-pointer"
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 size-2 rounded-full bg-[#1A73E8] ring-2 ring-white" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-xs font-semibold text-[#1F1F1F]">
                  Notifications
                </span>
                <span className="rounded-full bg-[#E8F0FE] px-2 py-0.5 text-[11px] font-medium text-[#1967D2]">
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
                      <span className="text-xs font-semibold text-[#1F1F1F] line-clamp-1">
                        {note.title}
                      </span>
                      {note.unread && (
                        <span className="size-1.5 shrink-0 rounded-full bg-[#1A73E8]" />
                      )}
                    </div>
                    <span className="text-[11px] leading-snug text-[#5F6368] line-clamp-2">
                      {note.description}
                    </span>
                    <span className="text-[10px] text-[#80868B]">
                      <RelativeTime timestamp={note.timestamp} />
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
              {activeRole !== "read_master" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push(notificationsHref)}
                    className="justify-center rounded-xl py-1.5 text-xs font-medium text-[#1967D2] cursor-pointer"
                  >
                    View all notifications
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {activeRole !== "read_master" && (
            <Link
              href={settingsHref}
              aria-label="Settings and profile"
              className="hidden sm:inline-flex size-9 items-center justify-center rounded-full text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#1F1F1F]"
            >
              <Settings className="size-4" />
            </Link>
          )}

          <RoleSwitcher />

          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="User profile menu"
              className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] bg-white p-0.5 sm:p-1 transition-colors hover:bg-[#F1F3F4] focus-visible:outline-none cursor-pointer"
            >
              <Avatar className="size-6 sm:size-7">
                <AvatarFallback className="bg-[#1A73E8] text-[10px] sm:text-[11px] font-semibold text-white">
                  {activeUser.avatarInitials}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl p-1.5">
              <div className="px-2.5 py-2">
                <p className="text-xs font-semibold text-[#1F1F1F]">
                  {activeUser.fullName}
                </p>
                <p className="text-[11px] text-[#5F6368]">{activeUser.email}</p>
                <p className="mt-1 text-[11px] font-medium text-[#1967D2]">
                  {roleMeta.label} · {activeUser.organizationName}
                </p>
              </div>
              {secondaryNav.length > 0 && <DropdownMenuSeparator />}
              {secondaryNav.map((item) => (
                <DropdownMenuItem
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs cursor-pointer",
                    pathname.startsWith(item.href) &&
                      "bg-[#E8F0FE] font-semibold text-[#1967D2]"
                  )}
                >
                  <NavIcon name={item.icon} className="size-3.5 text-[#5F6368]" />
                  {item.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push("/login")}
                className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs text-[#C5221F] cursor-pointer"
              >
                <LogOut className="size-3.5" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Quick Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-lg rounded-2xl bg-white p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#1F1F1F]">
              Quick Search ({roleMeta.label})
            </DialogTitle>
            <DialogDescription className="text-xs text-[#5F6368]">
              {activeRole === "c_verification"
                ? "Search assigned anonymized references and GEA application IDs."
                : "Search applications by GEA ID, title, or vendor organization."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. GEA-2026-000001..."
              className="h-10 rounded-xl border-[#E8EAED]"
            />
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#5F6368]">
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
                    className="h-auto w-full justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#F1F3F4]"
                  >
                    <div className="flex flex-col items-start">
                      <span className="font-mono text-xs font-semibold text-[#1F1F1F]">
                        {item.applicationId}
                        {activeRole === "c_verification"
                          ? ` · ${item.anonymizedRef}`
                          : ""}
                      </span>
                      <span className="text-xs text-[#5F6368]">
                        {activeRole === "c_verification"
                          ? `${item.title} (${item.businessCategory})`
                          : `${item.vendorCompanyName} — ${item.title}`}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#1967D2]">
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
