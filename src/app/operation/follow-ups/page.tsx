import type { Metadata } from "next";
import { OperationFollowUpsPortal } from "@/features/operation-portal/operation-followups";

export const metadata: Metadata = { title: "Notes and Follow-up" };

export default function OperationFollowUpsPage() {
  return <OperationFollowUpsPortal />;
}
