import type { Metadata } from "next";
import { AdminSettingsWorkspace } from "@/features/users/admin-settings-workspace";

export const metadata: Metadata = { title: "Admin Profile & Commissions" };

export default function AdminSettingsPage() {
  return <AdminSettingsWorkspace />;
}
