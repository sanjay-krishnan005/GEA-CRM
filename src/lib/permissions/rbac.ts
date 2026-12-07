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
  canCreateSubVendors: boolean;
  canSubmitApplications: boolean;
  canIssueVerificationDecision: boolean;
  canViewFullAuditLogs: boolean;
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
    canCreateSubVendors: false,
    canSubmitApplications: false,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: true,
  },
  vendor: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: false,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: true,
    canCreateSubVendors: true,
    canSubmitApplications: true,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: false,
  },
  sub_vendor: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: true,
    canViewReviewerIdentity: false,
    canViewOriginalDocuments: true,
    canViewPaymentRecords: false,
    canCreateSubVendors: false,
    canSubmitApplications: true,
    canIssueVerificationDecision: false,
    canViewFullAuditLogs: false,
  },
  c_verification: {
    canCreateVendors: false,
    canCreateReviewers: false,
    canAssignReviewers: false,
    canViewVendorIdentity: false,
    canViewReviewerIdentity: true,
    canViewOriginalDocuments: false,
    canViewPaymentRecords: false,
    canCreateSubVendors: false,
    canSubmitApplications: false,
    canIssueVerificationDecision: true,
    canViewFullAuditLogs: false,
  },
};

/**
 * Projects a full application record into a strictly anonymized dossier for C Verification.
 * Ensures vendor identity, email, and payment metadata are stripped at the data layer.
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
    applicationScope: app.title,
    businessCategory: app.businessCategory,
    regionTier: app.regionTier,
    currentVersion: app.currentVersion,
    status: app.status,
    redactedDocsCount: app.documentsReadyCount,
    requiredDocsCount: app.documentsTotalCount,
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
  if (!assignedReviewerName) return "Pending Assignment";
  if (role === "master_admin" || role === "c_verification") {
    return assignedReviewerName;
  }
  return "Independent Verification Unit (Blinded)";
}
