import type { Metadata } from "next";
import { VerificationQueueView } from "@/features/verification/verification-queue-view";

export const metadata: Metadata = { title: "Approved Applications" };

export default function VerificationApprovedPage() {
  return (
    <VerificationQueueView
      title="Approved Cases"
      description="Previously approved anonymized applications and their authorized revision snapshots."
      filterStatus="Approved"
    />
  );
}
