export type UserRole =
  | "master_admin"
  | "vendor"
  | "sub_vendor"
  | "c_verification";

export type ApplicationStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Awaiting Clarification"
  | "Approved"
  | "Rejected";

export type DocumentClassification = "original" | "redacted_verification_copy";

export type DocumentReviewStatus =
  | "Pending Redaction"
  | "Ready for Verification"
  | "Verified"
  | "Correction Required";

export type PaymentStatus =
  | "Pending"
  | "Recorded"
  | "Verified"
  | "Discrepancy";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  organizationName: string;
  avatarInitials: string;
  status: "Active" | "Invited" | "Suspended";
  lastActiveAt: string;
  /** Only populated for sub-vendor accounts to bind them to one parent vendor */
  parentVendorId?: string;
}

export interface VendorAccount {
  id: string;
  vendorCode: string;
  companyName: string;
  registrationNumber: string;
  primaryContactName: string;
  primaryContactEmail: string;
  country: string;
  industrySector: string;
  accountStatus: "Active" | "Pending Onboarding" | "Suspended";
  subVendorCount: number;
  applicationsCount: number;
  createdAt: string;
}

export interface SubVendorAccount {
  id: string;
  parentVendorId: string;
  fullName: string;
  email: string;
  department: string;
  assignedApplicationsCount: number;
  status: "Active" | "Invited";
  createdAt: string;
}

export interface VerificationReviewer {
  id: string;
  reviewerCode: string;
  fullName: string;
  email: string;
  specialization: string;
  activeAssignments: number;
  completedReviews: number;
  avgTurnaroundHours: number;
  status: "Available" | "At Capacity" | "On Leave";
}

export interface ApplicationRevision {
  version: number;
  submittedAt: string;
  submittedByRole: "vendor" | "sub_vendor";
  summary: string;
  statusAtRevision: ApplicationStatus;
}

export interface VendorApplication {
  /** Stable across all revisions: e.g. GEA-2026-000001 */
  applicationId: string;
  /** Blinded reference code used exclusively in C Verification views */
  anonymizedRef: string;
  vendorId: string;
  vendorCompanyName: string;
  vendorContactEmail: string;
  assignedSubVendorId?: string;
  assignedSubVendorName?: string;
  assignedReviewerId?: string;
  assignedReviewerName?: string;
  title: string;
  businessCategory: string;
  regionTier: string;
  currentVersion: number;
  status: ApplicationStatus;
  completionPercentage: number;
  documentsReadyCount: number;
  documentsTotalCount: number;
  paymentStatus: PaymentStatus;
  paymentAmountUsd: number;
  submittedAt?: string;
  updatedAt: string;
  clarificationNote?: string;
  verificationDecisionNote?: string;
  revisions: ApplicationRevision[];
}

/**
 * Strict anonymized projection exposed to C Verification.
 * Intentionally omits vendorId, vendorCompanyName, vendorContactEmail, and vendor-to-reviewer mappings.
 */
export interface AnonymizedVerificationCase {
  applicationId: string;
  anonymizedRef: string;
  applicationScope: string;
  businessCategory: string;
  regionTier: string;
  currentVersion: number;
  status: ApplicationStatus;
  redactedDocsCount: number;
  requiredDocsCount: number;
  submittedAt?: string;
  updatedAt: string;
  dueDate: string;
  priority: "Standard" | "Elevated" | "Urgent";
  clarificationNote?: string;
  lastDecisionNote?: string;
  revisionHistory: Array<{
    version: number;
    submittedAt: string;
    summary: string;
  }>;
}

export interface DocumentItem {
  id: string;
  applicationId: string;
  anonymizedRef: string;
  vendorId: string;
  vendorCompanyName: string;
  documentType: string;
  originalFileName: string;
  redactedFileName?: string;
  version: number;
  classification: DocumentClassification;
  reviewStatus: DocumentReviewStatus;
  uploadedByRole: "vendor" | "sub_vendor";
  uploadedAt: string;
  fileSizeLabel: string;
  redactionCheckedBy?: string;
}

export interface PaymentRecord {
  id: string;
  referenceNumber: string;
  applicationId: string;
  vendorId: string;
  vendorCompanyName: string;
  paymentType: "Onboarding Fee" | "Annual Compliance" | "B2B Escrow Deposit";
  amountUsd: number;
  method: "Wire Transfer" | "ACH" | "Corporate Card";
  status: PaymentStatus;
  recordedAt: string;
}

export interface NotificationItem {
  id: string;
  role: UserRole;
  title: string;
  description: string;
  timestamp: string;
  category: "assignment" | "status" | "clarification" | "payment" | "system";
  unread: boolean;
  href: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetId: string;
  details: string;
  confidentialityTag?: "Restricted" | "Redacted" | "Standard";
}

export interface ChartTimePoint {
  period: string;
  submitted: number;
  underReview: number;
  approved: number;
  clarification: number;
}
