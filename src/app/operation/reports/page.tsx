import type { Metadata } from "next";
import { OperationReportsPortal } from "@/features/operation-portal/operation-reports";

export const metadata: Metadata = { title: "Operational Report" };

export default function OperationReportsPage() {
  return <OperationReportsPortal />;
}
