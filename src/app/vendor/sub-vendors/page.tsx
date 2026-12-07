import type { Metadata } from "next";
import { VendorSubVendorsView } from "@/features/sub-vendors/vendor-sub-vendors-view";

export const metadata: Metadata = { title: "Sub-vendors (Optional)" };

export default function VendorSubVendorsPage() {
  return <VendorSubVendorsView />;
}
