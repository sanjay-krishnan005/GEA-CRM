import type { Metadata } from "next";
import { NotificationsView } from "@/features/notifications/notifications-view";

export const metadata: Metadata = { title: "Vendor Notifications" };

export default function VendorNotificationsPage() {
  return <NotificationsView role="vendor" />;
}
