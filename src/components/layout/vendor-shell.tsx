"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  CreditCard,
  FilePlus2,
  FileText,
  GraduationCap,
  History,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Percent,
  Search,
  User,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import {
  useVendorPortal,
  VendorPortalProvider,
} from "@/features/vendor-portal/vendor-store";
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

interface SidebarGroup {
  heading: string;
  items: Array<{
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const VENDOR_SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    heading: "VENDOR PORTAL",
    items: [
      { label: "Dashboard", href: "/vendor/dashboard", icon: Home },
      {
        label: "New Student Application",
        href: "/vendor/applications/new",
        icon: FilePlus2,
      },
      {
        label: "Application Management",
        href: "/vendor/applications",
        icon: FileText,
      },
      {
        label: "Payment and Invoices",
        href: "/vendor/payments",
        icon: CreditCard,
      },
      {
        label: "Commission Management",
        href: "/vendor/commission",
        icon: Percent,
      },
      { label: "Chat", href: "/vendor/messages", icon: MessageSquare },
    ],
  },
  {
    heading: "ACCOUNT",
    items: [
      { label: "My Profile", href: "/vendor/profile", icon: User },
      { label: "Login History", href: "/vendor/login-history", icon: History },
    ],
  },
];

function VendorSidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col border-r border-[#CBD5E1] bg-[#F1F5FB] text-[#0F172A] select-none">
      <div className="flex h-14 items-center gap-2.5 border-b border-[#CBD5E1] bg-white px-4">
        <div className="flex size-7 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-2xs">
          <GraduationCap className="size-4" />
        </div>
        <Link
          href="/vendor/dashboard"
          onClick={onNavigate}
          className="text-sm font-bold tracking-tight text-[#0F172A]"
        >
          GEA-SK{" "}
          <span className="text-xs font-semibold text-[#2563EB]">Vendor</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {VENDOR_SIDEBAR_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-1">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/vendor/dashboard" &&
                  pathname.startsWith(item.href) &&
                  !(
                    item.href === "/vendor/applications" &&
                    pathname === "/vendor/applications/new"
                  ));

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
        ))}
      </div>
    </div>
  );
}

function VendorShellInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { activeRole, setActiveRole } = useRoleContext();
  const { profile, applications, conversations } = useVendorPortal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    if (activeRole !== "vendor") {
      setActiveRole("vendor");
    }
  }, [activeRole, setActiveRole]);

  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const appHits = applications
      .filter(
        (a) =>
          a.appRef.toLowerCase().includes(q) ||
          `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
          a.universityName.toLowerCase().includes(q) ||
          a.programName.toLowerCase().includes(q)
      )
      .map((a) => ({
        title: `${a.appRef} — ${a.firstName} ${a.lastName}`,
        subtitle: `${a.universityName} · ${a.programName}`,
        href: "/vendor/applications",
      }));

    const uniHits = PARTNER_UNIVERSITIES.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q)
    ).map((u) => ({
      title: u.name,
      subtitle: `${u.city}, ${u.country} · Apply Now`,
      href: `/vendor/applications/new?universityId=${u.id}`,
    }));

    return [...appHits, ...uniHits].slice(0, 6);
  }, [applications, searchQuery]);

  const unreadMessages = conversations.filter((c) => c.unread).length;

  return (
    <div className="min-h-screen flex bg-[#E5ECF4] text-[#0F172A]">
      {/* Desktop Clean Light Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 bg-[#F1F5FB]">
        <div className="sticky top-0 h-screen">
          <VendorSidebarNav />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Crisp White Top Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#CBD5E1] bg-white px-4 sm:px-6 shadow-xs">
          <div className="flex flex-1 items-center gap-2.5 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                aria-label="Open vendor navigation"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF6FF] lg:hidden cursor-pointer"
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-60 bg-[#F1F5FB] p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Vendor Navigation</SheetTitle>
                </SheetHeader>
                <VendorSidebarNav onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            {/* Soft Rounded Search Bar */}
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#475569]" />
              <Input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student IDs, applications, universities..."
                className="h-9 rounded-full border-[#94A3B8] bg-[#F8FAFC] pl-9 text-xs focus-visible:bg-white focus-visible:border-[#2563EB]"
              />
              {searchFocused && searchHits.length > 0 && (
                <div className="absolute top-10 left-0 z-40 w-full rounded-xl border border-[#E2E8F0] bg-white py-1 shadow-lg">
                  {searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.href}-${idx}`}
                      type="button"
                      onMouseDown={() => {
                        router.push(hit.href);
                        setSearchQuery("");
                      }}
                      className="flex w-full flex-col px-3.5 py-2 text-left hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {hit.title}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        {hit.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:block">
              <RoleSwitcher compact />
            </div>

            <Link
              href="/vendor/messages"
              aria-label="Notifications & Messages"
              className="relative inline-flex size-8 items-center justify-center rounded-full text-[#475569] hover:bg-[#F1F5F9]"
            >
              <Bell className="size-4" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#2563EB]" />
              )}
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[#F1F5F9] focus-visible:outline-none cursor-pointer">
                <Avatar className="size-8">
                  <AvatarFallback className="bg-[#2563EB] text-xs font-semibold text-white">
                    {profile.avatarInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {profile.vendorName}
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {profile.fullName} ({profile.roleLabel})
                  </span>
                </div>
                <ChevronDown className="hidden md:inline size-3.5 text-[#64748B]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
                <div className="px-2.5 py-2">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {profile.vendorName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {profile.fullName} · {profile.roleLabel}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{profile.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/vendor/profile")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
                >
                  <User className="size-3.5 text-[#64748B]" />
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/vendor/login-history")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs cursor-pointer"
                >
                  <History className="size-3.5 text-[#64748B]" />
                  Login History
                </DropdownMenuItem>
                <DropdownMenuSeparator />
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
          <div className="mx-auto w-full max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function VendorShell({ children }: { children: React.ReactNode }) {
  return (
    <VendorPortalProvider>
      <VendorShellInner>{children}</VendorShellInner>
    </VendorPortalProvider>
  );
}
