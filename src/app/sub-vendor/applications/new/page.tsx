import type { Metadata } from "next";
import { VendorApplicationForm } from "@/features/applications/vendor-application-form";

export const metadata: Metadata = { title: "Create Application" };

export default function SubVendorNewApplicationPage() {
  return <VendorApplicationForm actorRole="sub_vendor" />;
}
