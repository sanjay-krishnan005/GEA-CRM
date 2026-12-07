import type { Metadata } from "next";
import { NotificationsView } from "@/features/notifications/notifications-view";

export const metadata: Metadata = { title: "Sub-vendor Notifications" };

export default function SubVendorNotificationsPage() {
  return <NotificationsView role="sub_vendor" />;
}
