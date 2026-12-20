import type { Metadata } from "next";
import { MasterCommissionsPortal } from "@/features/master-portal/master-commissions";

export const metadata: Metadata = { title: "Commission Management" };

export default function AdminCommissionsPage() {
  return <MasterCommissionsPortal />;
}
