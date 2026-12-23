import type { CrmStudentApplication } from "@/features/crm-store/crm-types";

/**
 * University Portal visibility rule:
 * Exclude Partner Drafts and unverified Partner submissions until Operations
 * verifies and forwards the file to the University.
 */
export function isUniversityVisibleApplication(
  app: CrmStudentApplication
): boolean {
  return (
    app.status !== "Draft" &&
    app.status !== "Pending Verification" &&
    app.status !== "Resubmit Requested" &&
    (app.workflowStage === "University" ||
      app.workflowStage === "Offer Received" ||
      app.workflowStage === "Commission Statement" ||
      app.workflowStage === "Review & Settlement" ||
      app.status === "Verified by GEA-SK" ||
      app.status === "Approved Offers" ||
      (Boolean(app.offerStatus) && app.offerStatus !== "Pending"))
  );
}
