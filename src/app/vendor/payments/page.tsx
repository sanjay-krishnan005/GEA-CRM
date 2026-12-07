import type { Metadata } from "next";
import { PaymentsView } from "@/features/payments/payments-view";

export const metadata: Metadata = { title: "Vendor Payments" };

export default function VendorPaymentsPage() {
  return <PaymentsView role="vendor" />;
}
