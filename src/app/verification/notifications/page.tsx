import type { Metadata } from "next";
import { NotificationsView } from "@/features/notifications/notifications-view";

export const metadata: Metadata = { title: "Verification Notifications" };

export default function VerificationNotificationsPage() {
  return <NotificationsView role="c_verification" />;
}
