import type { Metadata } from "next";
import { VendorLoginHistoryView } from "@/features/vendor-portal/vendor-login-history";

export const metadata: Metadata = { title: "Login History" };

export default function VendorLoginHistoryPage() {
  return <VendorLoginHistoryView />;
}
