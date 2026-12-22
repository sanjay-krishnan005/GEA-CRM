import type { Metadata } from "next";
import { OperationCommunicationPortal } from "@/features/operation-portal/operation-communication";

export const metadata: Metadata = { title: "Communication — Operations" };

export default function OperationCommunicationPage() {
  return <OperationCommunicationPortal />;
}
