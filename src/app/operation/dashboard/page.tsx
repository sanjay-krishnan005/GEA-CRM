import type { Metadata } from "next";
import { OperationDashboardPortal } from "@/features/operation-portal/operation-dashboard";

export const metadata: Metadata = { title: "Operation Dashboard" };

export default function OperationDashboardPage() {
  return <OperationDashboardPortal />;
}
