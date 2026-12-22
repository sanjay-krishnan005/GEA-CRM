import type { Metadata } from "next";
import { UniversityCommunicationPortal } from "@/features/university-portal/university-communication";

export const metadata: Metadata = { title: "University Communication" };

export default function UniversityCommunicationPage() {
  return <UniversityCommunicationPortal />;
}
