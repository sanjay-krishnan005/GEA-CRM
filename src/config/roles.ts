import type { ApplicationStatus, UserProfile, UserRole } from "@/types/crm";

export interface RoleMeta {
  role: UserRole;
  label: string;
  shortLabel: string;
  badgeText: string;
  dashboardPath: string;
  welcomeHeading: string;
  welcomeSubtext: string;
  defaultUser: UserProfile;
}

export const ROLE_METADATA: Record<UserRole, RoleMeta> = {
  master_admin: {
    role: "master_admin",
    label: "Master Admin",
    shortLabel: "Master Admin",
    badgeText: "Full Control",
    dashboardPath: "/admin/dashboard",
    welcomeHeading: "Master Admin",
    welcomeSubtext:
      "Manage vendors, review applications, oversee verification, and track daily reports.",
    defaultUser: {
      id: "usr-admin-01",
      fullName: "Elena Vance",
      email: "admin@gea-sk.com",
      role: "master_admin",
      organizationName: "GEA-SK Administration",
      avatarInitials: "EV",
      status: "Active",
      lastActiveAt: "2026-12-14T09:15:00Z",
    },
  },
  operation: {
    role: "operation",
    label: "Operation",
    shortLabel: "Operation",
    badgeText: "Ops & Verification",
    dashboardPath: "/operation/dashboard",
    welcomeHeading: "Operation Console",
    welcomeSubtext:
      "Verify student applications, check single-entry documents, manage follow-ups, and track operational reports.",
    defaultUser: {
      id: "usr-ops-01",
      fullName: "Kavya Menon",
      email: "operations@gea-sk.com",
      role: "operation",
      organizationName: "GEA-SK Operations",
      avatarInitials: "KM",
      status: "Active",
      lastActiveAt: "2026-12-20T09:30:00Z",
    },
  },
  university: {
    role: "university",
    label: "University",
    shortLabel: "University",
    badgeText: "Admissions Portal",
    dashboardPath: "/university/dashboard",
    welcomeHeading: "University Portal",
    welcomeSubtext:
      "Review verified student applications, issue conditional or unconditional offers, and confirm enrolments.",
    defaultUser: {
      id: "usr-uni-01",
      fullName: "Dr. Erik Lindholm",
      email: "admissions@kth.se",
      role: "university",
      organizationName: "KTH Royal Institute of Technology",
      avatarInitials: "EL",
      status: "Active",
      lastActiveAt: "2026-12-20T10:00:00Z",
    },
  },
  vendor: {
    role: "vendor",
    label: "Vendor",
    shortLabel: "Vendor",
    badgeText: "Partner Account",
    dashboardPath: "/vendor/dashboard",
    welcomeHeading: "Welcome back",
    welcomeSubtext:
      "Submit applications, manage your profile ledger, and track review decisions.",
    defaultUser: {
      id: "usr-vnd-01",
      fullName: "Marcus Thorne",
      email: "m.thorne@nordicprecision.io",
      role: "vendor",
      organizationName: "Nordic Precision Logistics",
      avatarInitials: "MT",
      status: "Active",
      lastActiveAt: "2026-12-14T08:50:00Z",
    },
  },
};

export const ROLE_ORDER: UserRole[] = [
  "master_admin",
  "operation",
  "vendor",
  "university",
];

export interface StatusStyle {
  label: string;
  bgClass: string;
  textClass: string;
  dotClass: string;
}

export const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, StatusStyle> = {
  Draft: {
    label: "Draft",
    bgClass: "bg-[#F1F3F4]",
    textClass: "text-[#5F6368]",
    dotClass: "bg-[#80868B]",
  },
  Submitted: {
    label: "Submitted",
    bgClass: "bg-[#E8F0FE]",
    textClass: "text-[#1967D2]",
    dotClass: "bg-[#1A73E8]",
  },
  "Under Review": {
    label: "Under Review",
    bgClass: "bg-[#E8F0FE]",
    textClass: "text-[#1967D2]",
    dotClass: "bg-[#1A73E8]",
  },
  "Awaiting Clarification": {
    label: "Action Required",
    bgClass: "bg-[#FEF7E0]",
    textClass: "text-[#B06000]",
    dotClass: "bg-[#F9AB00]",
  },
  Approved: {
    label: "Approved",
    bgClass: "bg-[#E6F4EA]",
    textClass: "text-[#137333]",
    dotClass: "bg-[#1E8E3E]",
  },
  Rejected: {
    label: "Rejected",
    bgClass: "bg-[#FCE8E6]",
    textClass: "text-[#C5221F]",
    dotClass: "bg-[#D93025]",
  },
};
