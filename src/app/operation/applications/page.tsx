import type { Metadata } from "next";
import { OperationApplicationsPortal } from "@/features/operation-portal/operation-applications";

export const metadata: Metadata = { title: "Operation Applications" };

export default function OperationApplicationsPage() {
  return <OperationApplicationsPortal />;
}
