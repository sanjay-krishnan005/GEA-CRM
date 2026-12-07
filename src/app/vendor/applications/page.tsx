import type { Metadata } from "next";
import { VendorApplicationsListView } from "@/features/applications/applications-list-views";

export const metadata: Metadata = { title: "Vendor Applications" };

export default function VendorApplicationsPage() {
  return <VendorApplicationsListView />;
}
