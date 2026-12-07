import type { Metadata } from "next";
import { ProfileView } from "@/features/users/profile-view";

export const metadata: Metadata = { title: "Admin Settings" };

export default function AdminSettingsPage() {
  return <ProfileView role="master_admin" title="Governance & Settings" />;
}
