import type { Metadata } from "next";
import { MasterPartnersPortal } from "@/features/master-portal/master-partners";

export const metadata: Metadata = { title: "Partners Management" };

export default function AdminVendorsPage() {
  return <MasterPartnersPortal />;
}
