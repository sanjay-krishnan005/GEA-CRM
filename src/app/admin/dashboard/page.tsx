import type { Metadata } from "next";
import { MasterDashboardPortal } from "@/features/master-portal/master-dashboard";

export const metadata: Metadata = { title: "Master Dashboard" };

export default function AdminDashboardPage() {
  return <MasterDashboardPortal />;
}
