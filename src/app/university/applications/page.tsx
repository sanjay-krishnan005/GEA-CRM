import type { Metadata } from "next";
import { UniversityApplicationsPortal } from "@/features/university-portal/university-applications";

export const metadata: Metadata = { title: "Application Review" };

export default function UniversityApplicationsPage() {
  return <UniversityApplicationsPortal />;
}
