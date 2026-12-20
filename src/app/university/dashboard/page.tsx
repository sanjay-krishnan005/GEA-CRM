import type { Metadata } from "next";
import { UniversityDashboardPortal } from "@/features/university-portal/university-dashboard";

export const metadata: Metadata = { title: "University Dashboard" };

export default function UniversityDashboardPage() {
  return <UniversityDashboardPortal />;
}
