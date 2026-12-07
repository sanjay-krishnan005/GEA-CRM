import type { Metadata } from "next";
import { CreateVendorForm } from "@/features/vendors/create-vendor-form";

export const metadata: Metadata = { title: "Create Vendor" };

export default function AdminNewVendorPage() {
  return <CreateVendorForm />;
}
