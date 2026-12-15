import type { Metadata } from "next";
import { ReadMasterDashboardView } from "@/features/applications/read-master-dashboard-view";

export const metadata: Metadata = { title: "Read Master Oversight" };

export default function ReadMasterDashboardPage() {
  return <ReadMasterDashboardView />;
}
