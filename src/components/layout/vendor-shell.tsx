"use client";

import React, { useCallback } from "react";
import {
  BookOpen,
  CreditCard,
  FilePlus2,
  FileText,
  GraduationCap,
  History,
  Home,
  MessageSquare,
  Percent,
  User,
} from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import {
  useVendorPortal,
  VendorPortalProvider,
} from "@/features/vendor-portal/vendor-store";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
  type WorkspaceSearchHit,
} from "@/components/layout/workspace-shell";

const VENDOR_PRIMARY_ITEMS: WorkspaceNavItem[] = [
  { label: "Dashboard", href: "/vendor/dashboard", icon: Home },
  {
    label: "New Application",
    href: "/vendor/applications/new",
    icon: FilePlus2,
  },
  {
    label: "My Applications",
    href: "/vendor/applications",
    icon: FileText,
  },
  {
    label: "Payments & Invoices",
    href: "/vendor/payments",
    icon: CreditCard,
  },
  {
    label: "Commission",
    href: "/vendor/commission",
    icon: Percent,
  },
  { label: "Chat", href: "/vendor/messages", icon: MessageSquare },
];

const VENDOR_SECONDARY_ITEMS: WorkspaceNavItem[] = [
  {
    label: "Resources",
    href: "/vendor/resources",
    icon: BookOpen,
    matchPrefixes: ["/vendor/resources", "/vendor/universities"],
  },
  { label: "My Profile", href: "/vendor/profile", icon: User },
  { label: "Login History", href: "/vendor/login-history", icon: History },
];

function VendorShellInner({ children }: { children: React.ReactNode }) {
  const { profile, applications } = useVendorPortal();

  const getSearchHits = useCallback(
    (query: string): WorkspaceSearchHit[] => {
      const q = query.toLowerCase();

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
    },
    [applications]
  );

  return (
    <WorkspaceShell
      role="vendor"
      brandIcon={GraduationCap}
      dashboardHref="/vendor/dashboard"
      primaryItems={VENDOR_PRIMARY_ITEMS}
      secondaryItems={VENDOR_SECONDARY_ITEMS}
      footerTitle="Education Partner"
      footerSubtitle="Student Dossiers & Tracking"
      searchPlaceholder="Search student IDs, applications, universities..."
      getSearchHits={getSearchHits}
      userDisplayName={profile.vendorName}
      userSubtitle={`${profile.fullName} · ${profile.roleLabel}`}
      userEmail={profile.email}
      avatarInitials={profile.avatarInitials}
    >
      {children}
    </WorkspaceShell>
  );
}

export function VendorShell({ children }: { children: React.ReactNode }) {
  return (
    <VendorPortalProvider>
      <VendorShellInner>{children}</VendorShellInner>
    </VendorPortalProvider>
  );
}
