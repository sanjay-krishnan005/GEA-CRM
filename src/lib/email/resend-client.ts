/**
 * Phase 1 Placeholder Interface for Resend Transactional Notifications.
 * Actual email dispatch will be wired in Phase 2.
 */

export type EmailNotificationTemplate =
  | "vendor_credentials_issued"
  | "sub_vendor_invited"
  | "reviewer_assignment_blinded"
  | "application_decision_issued"
  | "clarification_requested";

export interface OutboundEmailPayload {
  to: string;
  subject: string;
  template: EmailNotificationTemplate;
  variables: Record<string, string>;
}

export interface EmailDispatchService {
  send(payload: OutboundEmailPayload): Promise<{ queued: boolean; messageId: string }>;
}
