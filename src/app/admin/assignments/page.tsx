import type { Metadata } from "next";
import { AdminAssignmentsView } from "@/features/verification/admin-assignments-view";

export const metadata: Metadata = { title: "Reviewer Assignments" };

export default function AdminAssignmentsPage() {
  return <AdminAssignmentsView />;
}
