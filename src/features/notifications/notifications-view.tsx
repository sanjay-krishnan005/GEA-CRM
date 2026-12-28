"use client";

import React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { CrmNotification } from "@/features/crm-store/crm-types";
import { PageHeader } from "@/components/common/page-header";
import { RelativeTime } from "@/components/common/relative-time";
import { EmptyState } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/crm";

export function NotificationsView({ role }: { role: UserRole }) {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useCrmStore();

  const targetRole: CrmNotification["targetRoles"][number] =
    role === "master_admin" ||
    role === "vendor" ||
    role === "operation" ||
    role === "university"
      ? role
      : "master_admin";

  const items = notifications.filter((item) =>
    item.targetRoles.includes(targetRole)
  );
  const unreadCount = items.filter(
    (item) => !item.readByRoles.includes(targetRole)
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Role-scoped CRM alerts and workflow status updates."
        actions={
          <Button
            variant="outline"
            disabled={unreadCount === 0}
            onClick={() => markAllNotificationsRead(targetRole)}
            className="h-9 rounded-lg border-[#E5E7EB] bg-white text-xs cursor-pointer disabled:opacity-50"
          >
            <CheckCheck className="mr-1.5 size-3.5" />
            Mark all as read
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="No new notifications in this role workspace."
          icon={Bell}
        />
      ) : (
        <div className="rounded-xl border border-[#E5E7EB] bg-white divide-y divide-[#F3F4F6] overflow-hidden">
          {items.map((note) => {
            const isUnread = !note.readByRoles.includes(targetRole);
            return (
              <div
                key={note.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isUnread && (
                      <span className="size-2 rounded-full bg-[#6D28D9]" />
                    )}
                    <p className="text-sm font-semibold text-[#171717]">
                      {note.title}
                    </p>
                    {note.appRef && (
                      <NeutralToneBadge label={note.appRef} tone="neutral" />
                    )}
                  </div>
                  <p className="text-xs text-[#777777]">{note.message}</p>
                  <p className="text-[11px] text-[#999996]">
                    <RelativeTime timestamp={note.createdAt} />
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markNotificationRead(note.id, targetRole)}
                  render={<Link href={note.href} />}
                  className="h-8 shrink-0 rounded-xl border-[#E8E8E6] bg-white text-xs"
                >
                  Open module
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
