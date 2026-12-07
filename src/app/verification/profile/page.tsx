import type { Metadata } from "next";
import { ProfileView } from "@/features/users/profile-view";

export const metadata: Metadata = { title: "Verification Profile" };

export default function VerificationProfilePage() {
  return <ProfileView role="c_verification" title="Reviewer Profile" />;
}
