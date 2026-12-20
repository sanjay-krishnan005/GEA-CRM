import type { Metadata } from "next";
import { MasterReportsPortal } from "@/features/master-portal/master-reports";

export const metadata: Metadata = { title: "Report and Analytics" };

export default function AdminReportsPage() {
  return <MasterReportsPortal />;
}
