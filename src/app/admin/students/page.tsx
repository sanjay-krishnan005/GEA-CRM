import type { Metadata } from "next";
import { MasterStudentsPortal } from "@/features/master-portal/master-students";

export const metadata: Metadata = { title: "Students Directory" };

export default function AdminStudentsPage() {
  return <MasterStudentsPortal />;
}
