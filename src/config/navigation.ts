import type { UserRole } from "@/types/crm";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  primary?: boolean;
}

export const ROLE_NAVIGATION: Record<UserRole, NavItem[]> = {
  master_admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "Vendors", href: "/admin/vendors", icon: "Building2", primary: true },
    { label: "Applications", href: "/admin/applications", icon: "FileCheck2", primary: true },
    { label: "Verification Team", href: "/admin/verification-team", icon: "ShieldCheck", primary: true },
    { label: "Reports", href: "/admin/reports", icon: "BarChart3", primary: true },
    { label: "Assign Verification", href: "/admin/assignments", icon: "GitPullRequest" },
    { label: "Documents", href: "/admin/documents", icon: "FolderLock" },
    { label: "Payments", href: "/admin/payments", icon: "CreditCard" },
    { label: "Audit Logs", href: "/admin/audit-logs", icon: "History" },
    { label: "Notifications", href: "/admin/notifications", icon: "Bell" },
    { label: "Settings", href: "/admin/settings", icon: "Settings" },
  ],
  vendor: [
    { label: "Dashboard", href: "/vendor/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "My Applications", href: "/vendor/applications", icon: "FileText", primary: true },
    { label: "Create Application", href: "/vendor/applications/new", icon: "FilePlus2", primary: true },
    { label: "Sub-vendors", href: "/vendor/sub-vendors", icon: "Users", primary: true },
    { label: "Help & Support", href: "/vendor/support", icon: "LifeBuoy", primary: true },
    { label: "Documents", href: "/vendor/documents", icon: "FolderUp" },
    { label: "Payments", href: "/vendor/payments", icon: "CreditCard" },
    { label: "Notifications", href: "/vendor/notifications", icon: "Bell" },
    { label: "Profile & Account", href: "/vendor/profile", icon: "UserCircle" },
  ],
  sub_vendor: [
    { label: "Dashboard", href: "/sub-vendor/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "My Tasks", href: "/sub-vendor/assigned-applications", icon: "ClipboardList", primary: true },
    { label: "Documents", href: "/sub-vendor/documents", icon: "FolderUp", primary: true },
    { label: "Help & Support", href: "/sub-vendor/support", icon: "LifeBuoy", primary: true },
    { label: "Corrections Needed", href: "/sub-vendor/corrections", icon: "MessageSquareWarning" },
    { label: "Notifications", href: "/sub-vendor/notifications", icon: "Bell" },
    { label: "Profile & Account", href: "/sub-vendor/profile", icon: "UserCircle" },
  ],
  c_verification: [
    { label: "Dashboard", href: "/verification/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "Applications to Review", href: "/verification/pending-reviews", icon: "Clock", primary: true },
    { label: "Completed Reviews", href: "/verification/approved", icon: "CheckCircle2", primary: true },
    { label: "Help & Support", href: "/verification/support", icon: "LifeBuoy", primary: true },
    { label: "All Assigned", href: "/verification/assigned-applications", icon: "Inbox" },
    { label: "Clarifications", href: "/verification/clarifications", icon: "MessageSquareQuestion" },
    { label: "Rejected", href: "/verification/rejected", icon: "XCircle" },
    { label: "Notifications", href: "/verification/notifications", icon: "Bell" },
    { label: "Profile & Account", href: "/verification/profile", icon: "UserCircle" },
  ],
};

export function inferRoleFromPathname(pathname: string): UserRole | null {
  if (pathname.startsWith("/admin")) return "master_admin";
  if (pathname.startsWith("/vendor")) return "vendor";
  if (pathname.startsWith("/sub-vendor")) return "sub_vendor";
  if (pathname.startsWith("/verification")) return "c_verification";
  return null;
}
