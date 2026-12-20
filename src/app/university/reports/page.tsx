import type { Metadata } from "next";
import { UniversityReportsPortal } from "@/features/university-portal/university-reports";

export const metadata: Metadata = { title: "University Report" };

export default function UniversityReportsPage() {
  return <UniversityReportsPortal />;
}
