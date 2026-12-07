import type { Metadata } from "next";
import { SubVendorApplicationsListView } from "@/features/applications/applications-list-views";

export const metadata: Metadata = { title: "Assigned Applications" };

export default function SubVendorAssignedApplicationsPage() {
  return <SubVendorApplicationsListView />;
}
