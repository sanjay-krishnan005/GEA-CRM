import type {
  AnonymizedVerificationCase,
  UserRole,
  VendorApplication,
} from "@/types/crm";

export interface RolePermissions {
  canCreateVendors: boolean;
  canCreateReviewers: boolean;
  canAssignReviewers: boolean;
  canViewVendorIdentity: boolean;
  canViewReviewerIdentity: boolean;
  canViewOriginalDocuments: boolean;
  canViewPaymentRecords: boolean;
  canSubmitApplications: boolean;
  canIssueVerificationDecision: boolean;
  canViewFullAuditLogs: boolean;
  isReadOnly: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  master_admin: {
    canCreateVendors: true,
    canCreateReviewers: true,
    canAssignReviewers: true,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: true,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: true,
    canSubmitApplications: false,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: true,
    isReadOnly: false,
  },
  operation: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: true,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: false,
    canSubmitApplications: false,
    canIssueVerificationDecision: true,
    canViewFullAuditLogs: false,
    isReadOnly: false,
  },
  university: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: false,
    canViewReviewerIdentity: false,
    canViewOriginalDocuments: false,
    canViewPaymentRecords: false,
    canSubmitApplications: false,
    canIssueVerificationDecision: true,
    canViewFullAuditLogs: false,
    isReadOnly: false,
  },
  read_master: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: true,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: true,
    canSubmitApplications: false,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: true,
    isReadOnly: true,
  },
  vendor: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: false,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: true,
    canSubmitApplications: true,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: false,
    isReadOnly: false,
  },
  c_verification: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: false,
    canViewReviewerIdentity: true,
    canViewOriginalDocuments: false,
    canViewPaymentRecords: false,
    canSubmitApplications: false,
    canIssueVerificationDecision: true,
    canViewFullAuditLogs: false,
    isReadOnly: false,
  },
};

/**
 * Projects a full application record into a strictly anonymized dossier for C Verification.
 * Strips vendor identity, email, student/parent PII, and raw bank account numbers at the data layer.
 */
export function projectAnonymizedCase(
  app: VendorApplication,
  index: number
): AnonymizedVerificationCase {
  const priorities: Array<AnonymizedVerificationCase["priority"]> = [
    "Elevated",
    "Standard",
    "Urgent",
  ];
  return {
    applicationId: app.applicationId,
    anonymizedRef: app.anonymizedRef,
    applicationType: app.applicationType,
    applicationScope: app.title,
    businessCategory: app.businessCategory,
    regionTier: app.regionTier,
    anonymizedDetailsSummary: app.b2bScopeSummary,
    anonymizedAcademicSummary: app.studentDetails
      ? {
          program: app.studentDetails.institutionOrProgram,
          academicYear: app.studentDetails.academicYear,
          previousQualification: app.studentDetails.previousQualification,
          marksheetResult: app.studentDetails.marksheetScoreSummary,
          nationalityTier: app.studentDetails.nationality,
        }
      : undefined,
    anonymizedEntitySummary:
      app.companyDetails
        ? {
            businessType: app.companyDetails.businessType,
            region: app.companyDetails.country,
            tierOrTurnover: app.companyDetails.annualTurnover ?? "Registered Entity",
          }
        : app.partnerDetails
          ? {
              businessType: app.partnerDetails.serviceScope,
              region: app.partnerDetails.operatingRegion,
              tierOrTurnover: app.partnerDetails.partnershipTier,
            }
          : undefined,
    anonymizedPayoutSummary: {
      currency: app.bankPayoutDetails.payoutCurrency,
      maskedAccountLabel: app.bankPayoutDetails.maskedAccountLabel,
      taxStatusLabel:
        app.paymentStatus === "Verified"
          ? "Tax & Payout Account Verified"
          : "Payout Account Submitted (Masked)",
    },
    anonymizedDocuments: app.attachedDocuments.map((doc) => ({
      id: doc.id,
      label: doc.label,
      anonymizedFileName: doc.redactedFileName,
      version: doc.version,
      fileSizeLabel: doc.fileSizeLabel,
      uploadedAt: doc.uploadedAt,
      previewSummary: doc.previewSummary,
    })),
    currentVersion: app.currentVersion,
    status: app.status,
    redactedDocsCount: app.attachedDocuments.length,
    requiredDocsCount: app.attachedDocuments.length,
    submittedAt: app.submittedAt,
    updatedAt: app.updatedAt,
    dueDate: "2026-12-14T17:00:00Z",
    priority: priorities[index % priorities.length],
    clarificationNote: app.clarificationNote,
    lastDecisionNote: app.verificationDecisionNote,
    revisionHistory: app.revisions.map((rev) => ({
      version: rev.version,
      submittedAt: rev.submittedAt,
      summary: rev.summary,
    })),
  };
}

/**
 * Returns the reviewer label visible to a given role while enforcing confidentiality.
 */
export function getVisibleReviewerLabel(
  role: UserRole,
  assignedReviewerName?: string
): string {
  if (!assignedReviewerName) return "Assigned Automatically on Submit";
  if (
    role === "master_admin" ||
    role === "read_master" ||
    role === "c_verification"
  ) {
    return assignedReviewerName;
  }
  return "Independent Verification Team";
}
