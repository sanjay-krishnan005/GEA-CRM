import type { Metadata } from "next";
import { VendorApplicationsPortal } from "@/features/vendor-portal/vendor-applications-portal";

export const metadata: Metadata = { title: "My Applications" };

export default function VendorApplicationsPage() {
  return <VendorApplicationsPortal />;
}
