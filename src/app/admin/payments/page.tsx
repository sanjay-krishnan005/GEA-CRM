import type { Metadata } from "next";
import { MasterPaymentsPortal } from "@/features/master-portal/master-payments";

export const metadata: Metadata = { title: "Invoice and Payment" };

export default function AdminPaymentsPage() {
  return <MasterPaymentsPortal />;
}
