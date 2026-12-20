import type { Metadata } from "next";
import { MasterDataPortal } from "@/features/master-portal/master-data";

export const metadata: Metadata = { title: "Applications — Master Data" };

export default function AdminApplicationsPage() {
  return <MasterDataPortal />;
}
