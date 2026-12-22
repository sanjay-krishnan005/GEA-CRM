import type { Metadata } from "next";
import { OperationSettingsPortal } from "@/features/operation-portal/operation-settings";

export const metadata: Metadata = { title: "Settings — Operations" };

export default function OperationSettingsPage() {
  return <OperationSettingsPortal />;
}
