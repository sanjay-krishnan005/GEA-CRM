import type { Metadata } from "next";
import { AdminApplicationsListView } from "@/features/applications/applications-list-views";

export const metadata: Metadata = { title: "All Applications" };

export default function AdminApplicationsPage() {
  return <AdminApplicationsListView />;
}
