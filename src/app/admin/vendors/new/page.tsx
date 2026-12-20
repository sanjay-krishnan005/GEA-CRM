import type { Metadata } from "next";
import { MasterPartnersPortal } from "@/features/master-portal/master-partners";

export const metadata: Metadata = { title: "Add Partner" };

export default function AdminVendorsNewPage() {
  return <MasterPartnersPortal defaultOpenAdd />;
}
