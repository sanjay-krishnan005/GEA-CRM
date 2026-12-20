import type { Metadata } from "next";
import { MasterExpensesPortal } from "@/features/master-portal/master-expenses";

export const metadata: Metadata = { title: "Expenses Management" };

export default function AdminExpensesPage() {
  return <MasterExpensesPortal />;
}
