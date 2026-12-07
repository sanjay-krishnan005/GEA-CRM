import type { Metadata } from "next";
import { SupportView } from "@/features/support/support-view";

export const metadata: Metadata = { title: "Help & Support" };

export default function VerificationSupportPage() {
  return <SupportView role="c_verification" />;
}
