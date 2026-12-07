import type { Metadata } from "next";
import { AdminAuditLogsView } from "@/features/audit/admin-audit-view";

export const metadata: Metadata = { title: "Audit Logs" };

export default function AdminAuditLogsPage() {
  return <AdminAuditLogsView />;
}
