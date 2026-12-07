import type { Metadata } from "next";
import { VerificationQueueView } from "@/features/verification/verification-queue-view";

export const metadata: Metadata = { title: "Rejected Applications" };

export default function VerificationRejectedPage() {
  return (
    <VerificationQueueView
      title="Rejected Cases"
      description="Anonymized applications rejected due to compliance or attestation exceptions."
      filterStatus="Rejected"
    />
  );
}
