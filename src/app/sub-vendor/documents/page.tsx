import type { Metadata } from "next";
import { DocumentsView } from "@/features/documents/documents-view";

export const metadata: Metadata = { title: "Sub-vendor Documents" };

export default function SubVendorDocumentsPage() {
  return <DocumentsView role="sub_vendor" />;
}
