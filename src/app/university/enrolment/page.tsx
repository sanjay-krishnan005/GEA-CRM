import type { Metadata } from "next";
import { UniversityEnrolmentPortal } from "@/features/university-portal/university-enrolment";

export const metadata: Metadata = { title: "Students Enrolment" };

export default function UniversityEnrolmentPage() {
  return <UniversityEnrolmentPortal />;
}
