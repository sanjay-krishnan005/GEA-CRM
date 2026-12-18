import type { Metadata } from "next";
import { VendorNewApplicationPortal } from "@/features/vendor-portal/vendor-new-application-portal";

export const metadata: Metadata = { title: "New Student Application" };

export default function NewVendorApplicationPage() {
  return <VendorNewApplicationPortal />;
}
