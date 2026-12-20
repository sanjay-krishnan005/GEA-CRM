export type UserRole =
  | "master_admin"
  | "operation"
  | "university"
  | "read_master"
  | "vendor"
  | "c_verification";

export type ApplicationType =
  | "Company Registration"
  | "Student Dossier"
  | "B2B Partner Case";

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
}

export interface ReadMasterAccount {
  id: string;
  fullName: string;
  email: string;
  department: string;
  status: "Active" | "Invited";
  createdAt: string;
}

export interface CommissionLedgerRow {
  id: string;
  sno: number;
  university: string;
  dateOfPay: string;
  secondPay: string;
  totalPay: number;
  invoice: string;
  commission: number;
  directCommission: number;
  distributedCommission: number;
}

export interface DistributorInfo {
  name: string;
  bankDetails: string;
  contact: string;
}

export interface VendorAccount {
  id: string;
  vendorCode: string;
  companyName: string;
  registrationNumber: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  country: string;
  industrySector: string;
  bankDetails: string;
  swiftNumber: string;
  distributor?: DistributorInfo;
  ledgerRows: CommissionLedgerRow[];
  accountStatus: "Active" | "Pending Onboarding" | "Suspended";
  /** Privately mapped C Verification reviewer assigned when Master Admin creates the vendor */
  assignedReviewerId?: string;
  assignedReviewerName?: string;
  applicationsCount: number;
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
  submittedByRole: "vendor";
  summary: string;
  statusAtRevision: ApplicationStatus;
}

export interface ApplicationDocument {
  id: string;
  label: string;
  originalFileName: string;
  redactedFileName: string;
  version: number;
  fileSizeLabel: string;
  uploadedAt: string;
  uploadedByRole: "vendor";
  reviewStatus: DocumentReviewStatus;
  mimeType: string;
  previewSummary: string;
}

export interface StudentDossierDetails {
  studentFullName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  fatherName: string;
  motherName: string;
  phone: string;
  email: string;
  address: string;
  passportOrIdNumber: string;
  studentReferenceId: string;
  institutionOrProgram: string;
  academicYear: string;
  previousQualification: string;
  marksheetScoreSummary: string;
}

export interface CompanyApplicationDetails {
  legalName: string;
  registrationNumber: string;
  incorporationDate: string;
  country: string;
  address: string;
  website?: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  authorizedSignatory: string;
  businessType: string;
  annualTurnover?: string;
}

export interface PartnerCaseDetails {
  partnerName: string;
  tradeLicenseNumber: string;
  country: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  serviceScope: string;
  operatingRegion: string;
  partnershipTier: string;
}

export interface BankPayoutDetails {
  bankName: string;
  accountHolderName: string;
  accountOrIban: string;
  maskedAccountLabel: string;
  swiftCode: string;
  taxOrVatId: string;
  payoutCurrency: "USD" | "EUR" | "GBP" | "SEK";
}

export interface VendorApplication {
  /** Stable across all revisions: e.g. GEA-2026-000001 */
  applicationId: string;
  /** Blinded reference code used exclusively in C Verification views */
  anonymizedRef: string;
  applicationType: ApplicationType;
  vendorId: string;
  vendorCompanyName: string;
  vendorContactEmail: string;
  submittedByRole: "vendor";
  submittedByName: string;
  assignedReviewerId?: string;
  assignedReviewerName?: string;
  lastReminderSentAt?: string;
  title: string;
  businessCategory: string;
  regionTier: string;
  b2bScopeSummary: string;
  authorizedSignatory: string;
  companyDetails?: CompanyApplicationDetails;
  studentDetails?: StudentDossierDetails;
  partnerDetails?: PartnerCaseDetails;
  bankPayoutDetails: BankPayoutDetails;
  attachedDocuments: ApplicationDocument[];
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
 * Strips vendor identity, email, student/parent PII, and raw bank account numbers.
 */
export interface AnonymizedVerificationCase {
  applicationId: string;
  anonymizedRef: string;
  applicationType: ApplicationType;
  applicationScope: string;
  businessCategory: string;
  regionTier: string;
  anonymizedDetailsSummary: string;
  anonymizedAcademicSummary?: {
    program: string;
    academicYear: string;
    previousQualification: string;
    marksheetResult: string;
    nationalityTier: string;
  };
  anonymizedEntitySummary?: {
    businessType: string;
    region: string;
    tierOrTurnover: string;
  };
  anonymizedPayoutSummary: {
    currency: string;
    maskedAccountLabel: string;
    taxStatusLabel: string;
  };
  anonymizedDocuments: Array<{
    id: string;
    label: string;
    anonymizedFileName: string;
    version: number;
    fileSizeLabel: string;
    uploadedAt: string;
    previewSummary: string;
  }>;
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
  uploadedByRole: "vendor";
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
  paymentType: "Bank Payout Setup" | "Tax & IBAN Verification" | "Vendor Settlement";
  amountUsd: number;
  method: "Wire / IBAN" | "ACH" | "SWIFT";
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

export interface DailyReportRow {
  date: string;
  submitted: number;
  reviewed: number;
  approved: number;
  clarifications: number;
  commissionTotal: number;
}
