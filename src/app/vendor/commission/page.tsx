import type { Metadata } from "next";
import { VendorCommissionPortal } from "@/features/vendor-portal/vendor-commission-portal";

export const metadata: Metadata = { title: "Commission Management" };

export default function VendorCommissionPage() {
  return <VendorCommissionPortal />;
}
