"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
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

const UNIVERSITY_NAV_ITEMS: Array<{
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: "Dashboard", href: "/university/dashboard", icon: LayoutDashboard },
  {
    label: "Application Review",
    href: "/university/applications",
    icon: FileCheck2,
  },
  {
    label: "Offers and Admission",
    href: "/university/offers",
    icon: Award,
  },
  {
    label: "Students Enrolment",
    href: "/university/enrolment",
    icon: GraduationCap,
  },
  { label: "Report", href: "/university/reports", icon: BarChart3 },
];

function UniversitySidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col border-r border-[#CBD5E1] bg-[#F1F5FB] text-[#0F172A] select-none">
      <div className="flex h-14 items-center gap-2.5 border-b border-[#CBD5E1] bg-white px-4">
        <div className="flex size-7 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-2xs">
          <GraduationCap className="size-4" />
        </div>
        <Link
          href="/university/dashboard"
          onClick={onNavigate}
          className="text-sm font-bold tracking-tight text-[#0F172A]"
        >
          GEA-SK{" "}
          <span className="text-xs font-semibold text-[#2563EB]">
            University
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          UNIVERSITY PORTAL
        </p>
        {UNIVERSITY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition-colors",
                isActive
                  ? "bg-[#2563EB] font-semibold text-white shadow-xs"
                  : "font-medium text-[#1E293B] hover:bg-[#DBEAFE]/70 hover:text-[#0F172A]"
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  isActive ? "text-white" : "text-[#475569]"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="border-t border-[#CBD5E1] bg-white/70 px-4 py-3 text-xs text-[#475569]">
        <p className="font-semibold text-[#0F172A]">Admissions &amp; Enrolment</p>
        <p className="mt-0.5 text-[11px] text-[#475569]">
          Review, Decide &amp; Enrol
        </p>
      </div>
    </div>
  );
}

export function UniversityShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { activeRole, setActiveRole, activeUser } = useRoleContext();
  const { applications } = useCrmStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    if (activeRole !== "university") {
      setActiveRole("university");
    }
  }, [activeRole, setActiveRole]);

  const universityVisibleApps = useMemo(
    () => applications.filter((a) => a.status !== "Draft"),
    [applications]
  );

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return universityVisibleApps
      .filter(
        (a) =>
          a.appRef.toLowerCase().includes(q) ||
          `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
          a.programName.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [universityVisibleApps, searchQuery]);

  const awaitingReviewCount = universityVisibleApps.filter(
    (a) => a.workflowStage === "University"
  ).length;

  return (
    <div className="min-h-screen flex bg-[#E5ECF4] text-[#0F172A]">
      <aside className="hidden lg:block w-60 shrink-0 bg-[#F1F5FB]">
        <div className="sticky top-0 h-screen">
          <UniversitySidebarNav />
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#CBD5E1] bg-white px-4 sm:px-6 shadow-xs">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Open university navigation"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF6FF] lg:hidden cursor-pointer"
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-60 bg-[#F1F5FB] p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>University Navigation</SheetTitle>
                </SheetHeader>
                <UniversitySidebarNav onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#475569]" />
              <Input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student IDs, applicants, programs..."
                className="h-9 rounded-full border-[#94A3B8] bg-[#F8FAFC] pl-9 text-xs focus-visible:bg-white focus-visible:border-[#2563EB]"
              />
              {searchFocused && searchHits.length > 0 && (
                <div className="absolute top-10 left-0 z-40 w-full rounded-xl border border-[#CBD5E1] bg-white py-1 shadow-lg">
                  {searchHits.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onMouseDown={() => {
                        router.push("/university/applications");
                        setSearchQuery("");
                      }}
                      className="flex w-full flex-col px-3.5 py-2 text-left hover:bg-[#EFF6FF] cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {app.appRef} — {app.firstName} {app.lastName}
                      </span>
                      <span className="text-[11px] text-[#475569]">
                        {app.programName} · {app.targetIntake}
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

            <Link
              href="/university/applications"
              aria-label="Applications awaiting review"
              className="relative inline-flex size-8 items-center justify-center rounded-full text-[#475569] hover:bg-[#F1F5F9]"
            >
              <Bell className="size-4" />
              {awaitingReviewCount > 0 && (
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#2563EB]" />
              )}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[#F1F5F9] focus-visible:outline-none cursor-pointer">
                <Avatar className="size-8">
                  <AvatarFallback className="bg-[#2563EB] text-xs font-semibold text-white">
                    {activeUser.avatarInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {activeUser.organizationName}
                  </span>
                  <span className="text-[10px] text-[#475569]">
                    {activeUser.fullName} · Admissions
                  </span>
                </div>
                <ChevronDown className="hidden md:inline size-3.5 text-[#475569]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
                <div className="px-2.5 py-2">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {activeUser.organizationName}
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    {activeUser.fullName}
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    {activeUser.email}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/university/offers")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
                >
                  <Award className="size-3.5 text-[#475569]" />
                  Offers &amp; Admission
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/login")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-[#DC2626] cursor-pointer"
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
