import type { Metadata } from "next";
import { MasterActivityPortal } from "@/features/master-portal/master-activity";

export const metadata: Metadata = { title: "Global Activity Centre" };

export default function AdminActivityPage() {
  return <MasterActivityPortal />;
}
