import type { Metadata } from "next";
import { ProfileView } from "@/features/users/profile-view";

export const metadata: Metadata = { title: "Vendor Profile" };

export default function VendorProfilePage() {
  return <ProfileView role="vendor" title="Vendor Profile" />;
}
