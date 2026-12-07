import type { Metadata } from "next";
import { AdminDashboardView } from "@/features/applications/admin-dashboard-view";

export const metadata: Metadata = { title: "Master Admin Dashboard" };

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
