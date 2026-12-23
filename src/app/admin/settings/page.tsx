import type { Metadata } from "next";
import { MasterSettingsPortal } from "@/features/master-portal/master-settings";

export const metadata: Metadata = { title: "Super Admin Settings" };

export default function AdminSettingsPage() {
  return <MasterSettingsPortal />;
}
