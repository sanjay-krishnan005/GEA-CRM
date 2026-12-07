import type { Metadata } from "next";
import { VendorDashboardView } from "@/features/applications/vendor-dashboard-view";

export const metadata: Metadata = { title: "Vendor Dashboard" };

export default function VendorDashboardPage() {
  return <VendorDashboardView />;
}
