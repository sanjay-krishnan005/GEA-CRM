import type { Metadata } from "next";
import { AdminReportsView } from "@/features/audit/admin-reports-view";

export const metadata: Metadata = { title: "Compliance & Daily Reports" };

export default function AdminReportsPage() {
  return <AdminReportsView />;
}
