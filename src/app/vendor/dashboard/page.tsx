import type { Metadata } from "next";
import { VendorDashboardPortal } from "@/features/vendor-portal/vendor-dashboard-portal";

export const metadata: Metadata = { title: "Vendor Dashboard" };

export default function VendorDashboardPage() {
  return <VendorDashboardPortal />;
}
