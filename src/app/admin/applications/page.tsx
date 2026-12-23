import type { Metadata } from "next";
import { MasterApplicationsPortal } from "@/features/master-portal/master-applications";

export const metadata: Metadata = { title: "Applications" };

export default function AdminApplicationsPage() {
  return <MasterApplicationsPortal />;
}
