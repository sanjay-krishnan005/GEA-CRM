import type { Metadata } from "next";
import { ProfileView } from "@/features/users/profile-view";

export const metadata: Metadata = { title: "Sub-vendor Profile" };

export default function SubVendorProfilePage() {
  return <ProfileView role="sub_vendor" title="Sub-vendor Profile" />;
}
