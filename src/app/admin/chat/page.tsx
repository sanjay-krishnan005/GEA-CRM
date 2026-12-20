import type { Metadata } from "next";
import { MasterChatPortal } from "@/features/master-portal/master-chat";

export const metadata: Metadata = { title: "Central Chat" };

export default function AdminChatPage() {
  return <MasterChatPortal />;
}
