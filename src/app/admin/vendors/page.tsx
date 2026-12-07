import type { Metadata } from "next";
import { AdminVendorsView } from "@/features/vendors/admin-vendors-view";

export const metadata: Metadata = { title: "Vendors" };

export default function AdminVendorsPage() {
  return <AdminVendorsView />;
}
