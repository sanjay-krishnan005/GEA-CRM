import type { Metadata } from "next";
import { AdminVerificationTeamView } from "@/features/verification/admin-team-view";

export const metadata: Metadata = { title: "Verification Team" };

export default function AdminVerificationTeamPage() {
  return <AdminVerificationTeamView />;
}
