"use client";

import React, { useCallback } from "react";
import {
  Activity,
  BarChart3,
  Building2,
  CreditCard,
  Database,
  FileCheck2,
  History,
  LayoutDashboard,
  MessageSquare,
  Percent,
  Receipt,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import {
  WorkspaceShell,
  type WorkspaceNavItem,
  type WorkspaceSearchHit,
} from "@/components/layout/workspace-shell";

const MASTER_PRIMARY_ITEMS: WorkspaceNavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Activity Centre", href: "/admin/activity", icon: Activity },
  {
    label: "Partners",
    href: "/admin/vendors",
    icon: Building2,
    matchPrefixes: ["/admin/vendors"],
  },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Applications", href: "/admin/applications", icon: FileCheck2 },
  { label: "Invoices & Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Commission", href: "/admin/commissions", icon: Percent },
  { label: "Expenses", href: "/admin/expenses", icon: Receipt },
];

const MASTER_SECONDARY_ITEMS: WorkspaceNavItem[] = [
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Master Data", href: "/admin/master-data", icon: Database },
  {
    label: "Chat",
    href: "/admin/chat",
    icon: MessageSquare,
    matchPrefixes: ["/admin/chat", "/admin/notifications"],
  },
  { label: "Audit Trail", href: "/admin/audit-logs", icon: History },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function MasterShell({ children }: { children: React.ReactNode }) {
  const { activeUser } = useRoleContext();
  const { partners, applications, invoices } = useCrmStore();

  const getSearchHits = useCallback(
    (query: string): WorkspaceSearchHit[] => {
      const q = query.toLowerCase();

      const partnerHits = partners
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.partnerCode.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q)
        )
        .map((p) => ({
          title: `${p.partnerCode} — ${p.name}`,
          subtitle: `Partner · ${p.city}, ${p.country}`,
          href: "/admin/vendors",
        }));

      const appHits = applications
        .filter(
          (a) =>
            a.appRef.toLowerCase().includes(q) ||
            `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
            a.universityName.toLowerCase().includes(q)
        )
        .map((a) => ({
          title: `${a.appRef} — ${a.firstName} ${a.lastName}`,
          subtitle: `${a.universityName} · ${a.workflowStage}`,
          href: "/admin/applications",
        }));

      const invHits = invoices
        .filter(
          (i) =>
            i.invoiceNumber.toLowerCase().includes(q) ||
            i.particular.toLowerCase().includes(q)
        )
        .map((i) => ({
          title: `${i.invoiceNumber} — ₹${i.amountInvoiced.toLocaleString("en-IN")}`,
          subtitle: `${i.particular} · ${i.paymentStatus}`,
          href: "/admin/payments",
        }));

      return [...partnerHits, ...appHits, ...invHits].slice(0, 6);
    },
    [partners, applications, invoices]
  );

  return (
    <WorkspaceShell
      role="master_admin"
      brandIcon={Shield}
      dashboardHref="/admin/dashboard"
      primaryItems={MASTER_PRIMARY_ITEMS}
      secondaryItems={MASTER_SECONDARY_ITEMS}
      footerTitle="Full Platform Control"
      footerSubtitle="Central Audit & Reconciliation"
      searchPlaceholder="Search partners, students, or invoices..."
      getSearchHits={getSearchHits}
      userDisplayName={activeUser.fullName}
      userSubtitle="Super Admin · Central"
      userEmail={activeUser.email}
      avatarInitials={activeUser.avatarInitials}
    >
      {children}
    </WorkspaceShell>
  );
}
