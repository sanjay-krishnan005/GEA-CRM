"use client";

import React, { useCallback } from "react";
import {
  BarChart3,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
  type WorkspaceSearchHit,
} from "@/components/layout/workspace-shell";

const OPERATION_NAV_ITEMS: WorkspaceNavItem[] = [
  { label: "Dashboard", href: "/operation/dashboard", icon: LayoutDashboard },
  {
    label: "Application Management",
    href: "/operation/applications",
    icon: FileCheck2,
  },
  {
    label: "Document Verification",
    href: "/operation/documents",
    icon: ShieldCheck,
  },
  {
    label: "Notes & Follow-up",
    href: "/operation/follow-ups",
    icon: ClipboardList,
  },
  {
    label: "Operations Report",
    href: "/operation/reports",
    icon: BarChart3,
  },
];

const OPERATION_SECONDARY_ITEMS: WorkspaceNavItem[] = [
  {
    label: "Communication",
    href: "/operation/communication",
    icon: MessageSquare,
  },
  { label: "Settings", href: "/operation/settings", icon: Settings },
];

export function OperationShell({ children }: { children: React.ReactNode }) {
  const { activeUser } = useRoleContext();
  const { applications } = useCrmStore();

  const getSearchHits = useCallback(
    (query: string): WorkspaceSearchHit[] => {
      const q = query.toLowerCase();
      return applications
        .filter(
          (a) =>
            a.appRef.toLowerCase().includes(q) ||
            `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
            a.universityName.toLowerCase().includes(q) ||
            a.vendorName.toLowerCase().includes(q)
        )
        .slice(0, 6)
        .map((a) => ({
          title: `${a.appRef} — ${a.firstName} ${a.lastName}`,
          subtitle: `${a.universityName} · ${a.workflowStage}`,
          href: "/operation/applications",
        }));
    },
    [applications]
  );

  return (
    <WorkspaceShell
      role="operation"
      brandIcon={ShieldCheck}
      dashboardHref="/operation/dashboard"
      primaryItems={OPERATION_NAV_ITEMS}
      secondaryItems={OPERATION_SECONDARY_ITEMS}
      footerTitle="Operations & Verification"
      footerSubtitle="Partner & University Handoff"
      searchPlaceholder="Search student IDs, applicants, universities..."
      getSearchHits={getSearchHits}
      userDisplayName={activeUser.fullName}
      userSubtitle="Operation Team"
      userEmail={activeUser.email}
      avatarInitials={activeUser.avatarInitials}
    >
      {children}
    </WorkspaceShell>
  );
}
