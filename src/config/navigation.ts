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
    { label: "Audit Logs", href: "/admin/audit-logs", icon: "History" },
    { label: "Notifications", href: "/admin/notifications", icon: "Bell" },
    { label: "Profile & Commissions", href: "/admin/settings", icon: "UserCircle" },
  ],
  read_master: [
    { label: "Dashboard", href: "/read-master/dashboard", icon: "LayoutDashboard", primary: true },
  ],
  vendor: [
    { label: "Dashboard", href: "/vendor/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "Course Finder", href: "/vendor/course-finder", icon: "Search", primary: true },
    { label: "Applications", href: "/vendor/applications", icon: "FileText", primary: true },
    { label: "Messages", href: "/vendor/messages", icon: "MessageSquare", primary: true },
    { label: "Partner Universities", href: "/vendor/universities", icon: "Building2", primary: true },
    { label: "Reports", href: "/vendor/reports", icon: "BarChart3", primary: true },
    { label: "My Profile", href: "/vendor/profile", icon: "UserCircle" },
    { label: "Login History", href: "/vendor/login-history", icon: "History" },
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
    { label: "Profile", href: "/verification/profile", icon: "UserCircle" },
  ],
};

export function inferRoleFromPathname(pathname: string): UserRole | null {
  if (pathname.startsWith("/admin")) return "master_admin";
  if (pathname.startsWith("/read-master")) return "read_master";
  if (pathname.startsWith("/vendor")) return "vendor";
  if (pathname.startsWith("/verification")) return "c_verification";
  return null;
}
