import type { Metadata } from "next";
import { VendorPaymentsPortal } from "@/features/vendor-portal/vendor-payments-portal";

export const metadata: Metadata = { title: "Payment and Invoices" };

export default function VendorPaymentsPage() {
  return <VendorPaymentsPortal />;
}
