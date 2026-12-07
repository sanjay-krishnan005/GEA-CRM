import type { Metadata } from "next";
import { DocumentsView } from "@/features/documents/documents-view";

export const metadata: Metadata = { title: "Vendor Documents" };

export default function VendorDocumentsPage() {
  return <DocumentsView role="vendor" />;
}
