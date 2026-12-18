import type { Metadata } from "next";
import { VendorProfilePortal } from "@/features/vendor-portal/vendor-profile-portal";

export const metadata: Metadata = { title: "My Profile" };

export default function VendorProfilePage() {
  return <VendorProfilePortal />;
}
