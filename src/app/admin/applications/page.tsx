import type { Metadata } from "next";
import { MasterDataPortal } from "@/features/master-portal/master-data";

export const metadata: Metadata = { title: "Applications" };

export default function AdminApplicationsPage() {
  return <MasterDataPortal defaultTab="applications" />;
}
