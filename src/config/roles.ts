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
    shortLabel: "Admin",
    badgeText: "Full Oversight",
    dashboardPath: "/admin/dashboard",
    welcomeHeading: "Good morning, Admin",
    welcomeSubtext:
      "Add vendors, track incoming applications, and assign verification reviewers in one place.",
    defaultUser: {
      id: "usr-admin-01",
      fullName: "Elena Vance",
      email: "admin@gea-sk.com",
      role: "master_admin",
      organizationName: "GEA-SK Administration",
      avatarInitials: "EV",
      status: "Active",
      lastActiveAt: "2026-12-07T09:15:00Z",
    },
  },
  vendor: {
    role: "vendor",
    label: "Vendor",
    shortLabel: "Vendor",
    badgeText: "Vendor Account",
    dashboardPath: "/vendor/dashboard",
    welcomeHeading: "Welcome back",
    welcomeSubtext:
      "Start a new application, track your review status, or respond to verification questions.",
    defaultUser: {
      id: "usr-vnd-01",
      fullName: "Marcus Thorne",
      email: "m.thorne@nordicprecision.io",
      role: "vendor",
      organizationName: "Nordic Precision Logistics",
      avatarInitials: "MT",
      status: "Active",
      lastActiveAt: "2026-12-07T08:50:00Z",
    },
  },
  sub_vendor: {
    role: "sub_vendor",
    label: "Sub-vendor",
    shortLabel: "Sub-vendor",
    badgeText: "Team Member",
    dashboardPath: "/sub-vendor/dashboard",
    welcomeHeading: "My Workspace",
    welcomeSubtext:
      "See the tasks assigned to you, upload required files, and submit completed work.",
    defaultUser: {
      id: "usr-sub-01",
      fullName: "Priya Nair",
      email: "p.nair@nordicprecision.io",
      role: "sub_vendor",
      organizationName: "Nordic Precision Logistics",
      avatarInitials: "PN",
      status: "Active",
      lastActiveAt: "2026-12-07T08:30:00Z",
      parentVendorId: "vnd-001",
    },
  },
  c_verification: {
    role: "c_verification",
    label: "C Verification",
    shortLabel: "Verification",
    badgeText: "Independent Reviewer",
    dashboardPath: "/verification/dashboard",
    welcomeHeading: "Verification Workspace",
    welcomeSubtext:
      "Review assigned applications step by step using confidential, anonymized records.",
    defaultUser: {
      id: "usr-ver-01",
      fullName: "Reviewer C-04",
      email: "c04.verify@gea-sk.com",
      role: "c_verification",
      organizationName: "Independent Verification",
      avatarInitials: "C4",
      status: "Active",
      lastActiveAt: "2026-12-07T09:05:00Z",
    },
  },
};

export const ROLE_ORDER: UserRole[] = [
  "master_admin",
  "vendor",
  "sub_vendor",
  "c_verification",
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
    bgClass: "bg-[#EFEFED]",
    textClass: "text-[#555553]",
    dotClass: "bg-[#888885]",
  },
  Submitted: {
    label: "Submitted",
    bgClass: "bg-[#E6EEFF]",
    textClass: "text-[#315FB8]",
    dotClass: "bg-[#315FB8]",
  },
  "Under Review": {
    label: "Under Review",
    bgClass: "bg-[#E6EEFF]",
    textClass: "text-[#315FB8]",
    dotClass: "bg-[#315FB8]",
  },
  "Awaiting Clarification": {
    label: "Action Required",
    bgClass: "bg-[#FFF0D6]",
    textClass: "text-[#9A6819]",
    dotClass: "bg-[#9A6819]",
  },
  Approved: {
    label: "Approved",
    bgClass: "bg-[#DDF3E3]",
    textClass: "text-[#237A43]",
    dotClass: "bg-[#237A43]",
  },
  Rejected: {
    label: "Rejected",
    bgClass: "bg-[#FCE8E8]",
    textClass: "text-[#B42318]",
    dotClass: "bg-[#B42318]",
  },
};
