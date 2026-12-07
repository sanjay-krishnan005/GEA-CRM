"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { MOCK_NOTIFICATIONS } from "@/features/audit/mock-audit";
import { PageHeader } from "@/components/common/page-header";
import { RelativeTime } from "@/components/common/relative-time";
import { EmptyState } from "@/components/common/state-panels";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/crm";

export function NotificationsView({ role }: { role: UserRole }) {
  const initialItems = MOCK_NOTIFICATIONS.filter((item) => item.role === role);
  const [items, setItems] = useState(initialItems);

  function markAllRead() {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Role-scoped CRM alerts and workflow status updates. Email delivery via Resend will be wired in Phase 2."
        actions={
          <Button
            variant="outline"
            onClick={markAllRead}
            className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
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
        <div className="crm-card divide-y divide-[#E8E8E6]/80 rounded-2xl overflow-hidden">
          {items.map((note) => (
            <div
              key={note.id}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {note.unread && (
                    <span className="size-2 rounded-full bg-[#315FB8]" />
                  )}
                  <p className="text-sm font-semibold text-[#171717]">
                    {note.title}
                  </p>
                  <NeutralToneBadge label={note.category} tone="neutral" />
                </div>
                <p className="text-xs text-[#777777]">{note.description}</p>
                <p className="text-[11px] text-[#999996]">
                  <RelativeTime timestamp={note.timestamp} />
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                render={<Link href={note.href} />}
                className="h-8 shrink-0 rounded-xl border-[#E8E8E6] bg-white text-xs"
              >
                Open module
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
