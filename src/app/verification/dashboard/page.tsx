import type { Metadata } from "next";
import { VerificationDashboardView } from "@/features/applications/verification-dashboard-view";

export const metadata: Metadata = { title: "Verification Workspace" };

export default function VerificationDashboardPage() {
  return <VerificationDashboardView />;
}
