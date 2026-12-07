import type { Metadata } from "next";
import { VerificationQueueView } from "@/features/verification/verification-queue-view";

export const metadata: Metadata = { title: "Clarifications" };

export default function VerificationClarificationsPage() {
  return (
    <VerificationQueueView
      title="Clarifications Requested"
      description="Anonymized applications returned for vendor correction and new versioned document uploads."
      filterStatus="Awaiting Clarification"
    />
  );
}
