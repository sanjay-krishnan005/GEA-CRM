import type { Metadata } from "next";
import { NotificationsView } from "@/features/notifications/notifications-view";

export const metadata: Metadata = { title: "Admin Notifications" };

export default function AdminNotificationsPage() {
  return <NotificationsView role="master_admin" />;
}
