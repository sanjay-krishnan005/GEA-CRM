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
    { label: "Partners", href: "/admin/vendors", icon: "Building2", primary: true },
    { label: "Expenses Management", href: "/admin/expenses", icon: "Receipt", primary: true },
    { label: "Invoice and Payment", href: "/admin/payments", icon: "CreditCard", primary: true },
    { label: "Commission Management", href: "/admin/commissions", icon: "Percent", primary: true },
    { label: "Report and Analytics", href: "/admin/reports", icon: "BarChart3", primary: true },
    { label: "Master Data", href: "/admin/master-data", icon: "Database", primary: true },
    { label: "Chat", href: "/admin/chat", icon: "MessageSquare", primary: true },
  ],
  operation: [
    { label: "Dashboard", href: "/operation/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "Application Management", href: "/operation/applications", icon: "FileCheck2", primary: true },
    { label: "Document Verification", href: "/operation/documents", icon: "ShieldCheck", primary: true },
    { label: "Notes and Follow-up", href: "/operation/follow-ups", icon: "ClipboardList", primary: true },
    { label: "Operational Report", href: "/operation/reports", icon: "BarChart3", primary: true },
  ],
  university: [
    { label: "Dashboard", href: "/university/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "Application Review", href: "/university/applications", icon: "FileCheck2", primary: true },
    { label: "Offers and Admission", href: "/university/offers", icon: "Award", primary: true },
    { label: "Students Enrolment", href: "/university/enrolment", icon: "GraduationCap", primary: true },
    { label: "Report", href: "/university/reports", icon: "BarChart3", primary: true },
  ],
  read_master: [
    { label: "Dashboard", href: "/read-master/dashboard", icon: "LayoutDashboard", primary: true },
  ],
  vendor: [
    { label: "Dashboard", href: "/vendor/dashboard", icon: "LayoutDashboard", primary: true },
    { label: "New Student Application", href: "/vendor/applications/new", icon: "FilePlus2", primary: true },
    { label: "Application Management", href: "/vendor/applications", icon: "FileText", primary: true },
    { label: "Payment and Invoices", href: "/vendor/payments", icon: "CreditCard", primary: true },
    { label: "Commission Management", href: "/vendor/commission", icon: "Percent", primary: true },
    { label: "Chat", href: "/vendor/messages", icon: "MessageSquare", primary: true },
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
  if (pathname.startsWith("/operation")) return "operation";
  if (pathname.startsWith("/university")) return "university";
  if (pathname.startsWith("/read-master")) return "read_master";
  if (pathname.startsWith("/vendor")) return "vendor";
  if (pathname.startsWith("/verification")) return "c_verification";
  return null;
}
