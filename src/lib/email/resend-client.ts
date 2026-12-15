/**
 * Phase 1 Placeholder Interface for Resend Transactional Notifications.
 * Actual email dispatch will be wired in Phase 2.
 */

export type EmailNotificationTemplate =
  | "vendor_credentials_issued"
  | "read_master_invited"
  | "reviewer_assignment_blinded"
  | "reviewer_reminder_followup"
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
