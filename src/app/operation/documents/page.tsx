import type { Metadata } from "next";
import { OperationDocumentsPortal } from "@/features/operation-portal/operation-documents";

export const metadata: Metadata = { title: "Document Verification" };

export default function OperationDocumentsPage() {
  return <OperationDocumentsPortal />;
}
