import type { Metadata } from "next";
import { VendorMessagesPortal } from "@/features/vendor-portal/vendor-messages-portal";

export const metadata: Metadata = { title: "Messages" };

export default function VendorMessagesPage() {
  return <VendorMessagesPortal />;
}
