import type { Metadata } from "next";
import { VendorUniversitiesView } from "@/features/vendor-portal/vendor-universities";

export const metadata: Metadata = { title: "Partner Universities" };

export default function VendorUniversitiesPage() {
  return <VendorUniversitiesView />;
}
