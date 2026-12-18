import type { Metadata } from "next";
import { VendorReportsPortal } from "@/features/vendor-portal/vendor-reports-portal";

export const metadata: Metadata = { title: "Application Reports & Analytics" };

export default function VendorReportsPage() {
  return <VendorReportsPortal />;
}
