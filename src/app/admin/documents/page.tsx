import type { Metadata } from "next";
import { DocumentsView } from "@/features/documents/documents-view";

export const metadata: Metadata = { title: "Documents Vault" };

export default function AdminDocumentsPage() {
  return <DocumentsView role="master_admin" />;
}
