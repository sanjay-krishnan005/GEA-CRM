import type { Metadata } from "next";
import { UniversitySettingsPortal } from "@/features/university-portal/university-settings";

export const metadata: Metadata = { title: "University Settings" };

export default function UniversitySettingsPage() {
  return <UniversitySettingsPortal />;
}
