import type { Metadata } from "next";
import { VerificationQueueView } from "@/features/verification/verification-queue-view";

export const metadata: Metadata = { title: "Assigned Applications" };

export default function VerificationAssignedPage() {
  return (
    <VerificationQueueView
      title="Assigned Applications"
      description="All anonymized application dossiers assigned to your verification queue."
      showDecisionWorkbench
    />
  );
}
