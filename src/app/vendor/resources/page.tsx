import type { Metadata } from "next";
import { VendorUniversitiesView } from "@/features/vendor-portal/vendor-universities";

export const metadata: Metadata = { title: "Resources" };

export default function VendorResourcesPage() {
  return <VendorUniversitiesView />;
}
