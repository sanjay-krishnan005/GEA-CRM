import type { Metadata } from "next";
import { VerificationQueueView } from "@/features/verification/verification-queue-view";

export const metadata: Metadata = { title: "Pending Reviews" };

export default function VerificationPendingPage() {
  return (
    <VerificationQueueView
      title="Pending Reviews"
      description="Redacted dossiers awaiting Approve, Reject, or Clarification Required action."
      filterStatus="pending"
      showDecisionWorkbench
    />
  );
}
