"use client";

import React, { useCallback, useMemo } from "react";
import {
  Award,
  BarChart3,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Settings,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { isUniversityVisibleApplication } from "@/features/university-portal/university-visibility";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
  type WorkspaceSearchHit,
} from "@/components/layout/workspace-shell";

const UNIVERSITY_NAV_ITEMS: WorkspaceNavItem[] = [
  { label: "Dashboard", href: "/university/dashboard", icon: LayoutDashboard },
  {
    label: "Application Review",
    href: "/university/applications",
    icon: FileCheck2,
  },
  {
    label: "Offers & Admission",
    href: "/university/offers",
    icon: Award,
  },
  {
    label: "Student Enrolment",
    href: "/university/enrolment",
    icon: GraduationCap,
  },
  { label: "Reports", href: "/university/reports", icon: BarChart3 },
];

const UNIVERSITY_SECONDARY_ITEMS: WorkspaceNavItem[] = [
  {
    label: "Communication",
    href: "/university/communication",
    icon: MessageSquare,
  },
  { label: "Settings", href: "/university/settings", icon: Settings },
];

export function UniversityShell({ children }: { children: React.ReactNode }) {
  const { activeUser } = useRoleContext();
  const { applications } = useCrmStore();

  const universityVisibleApps = useMemo(
    () => applications.filter(isUniversityVisibleApplication),
    [applications]
  );

  const getSearchHits = useCallback(
    (query: string): WorkspaceSearchHit[] => {
      const q = query.toLowerCase();
      return universityVisibleApps
        .filter(
          (a) =>
            a.appRef.toLowerCase().includes(q) ||
            `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
            a.programName.toLowerCase().includes(q)
        )
        .slice(0, 6)
        .map((a) => ({
          title: `${a.appRef} — ${a.firstName} ${a.lastName}`,
          subtitle: `${a.programName} · ${a.targetIntake}`,
          href: "/university/applications",
        }));
    },
    [universityVisibleApps]
  );

  return (
    <WorkspaceShell
      role="university"
      brandIcon={GraduationCap}
      dashboardHref="/university/dashboard"
      primaryItems={UNIVERSITY_NAV_ITEMS}
      secondaryItems={UNIVERSITY_SECONDARY_ITEMS}
      footerTitle="Admissions & Enrolment"
      footerSubtitle="Review, Decide & Enrol"
      searchPlaceholder="Search student IDs, applicants, programs..."
      getSearchHits={getSearchHits}
      userDisplayName={activeUser.organizationName ?? "Partner University"}
      userSubtitle={`${activeUser.fullName} · Admissions`}
      userEmail={activeUser.email}
      avatarInitials={activeUser.avatarInitials}
    >
      {children}
    </WorkspaceShell>
  );
}
