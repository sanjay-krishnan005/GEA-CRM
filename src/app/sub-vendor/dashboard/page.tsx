import type { Metadata } from "next";
import { SubVendorDashboardView } from "@/features/applications/sub-vendor-dashboard-view";

export const metadata: Metadata = { title: "Sub-vendor Dashboard" };

export default function SubVendorDashboardPage() {
  return <SubVendorDashboardView />;
}
