import type { Metadata } from "next";
import { MasterDataPortal } from "@/features/master-portal/master-data";

export const metadata: Metadata = { title: "Master Data" };

export default function AdminMasterDataPage() {
  return <MasterDataPortal defaultTab="rules" />;
}
