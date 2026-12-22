"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CreditCard,
  FileCheck2,
  Mail,
  Percent,
  ShieldCheck,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatDateTime } from "@/lib/utils/format";
import { cn } from "cn";

type FeedFilter =
  | "All"
  | "Application"
  | "Document"
  | "Invoice"
  | "Commission"
  | "Email";

interface UnifiedEvent {
  id: string;
  category: Exclude<FeedFilter, "All">;
  title: string;
  detail: string;
  actor: string;
  ref: string;
  timeLabel: string;
  sortKey: string;
  href: string;
}

const CATEGORY_STYLE: Record<Exclude<FeedFilter, "All">, string> = {
  Application: "bg-[#EDE9FE] text-[#5B21B6]",
  Document: "bg-[#CCFBF1] text-[#0F766E]",
  Invoice: "bg-[#FEF3C7] text-[#92400E]",
  Commission: "bg-[#DCFCE7] text-[#166534]",
  Email: "bg-[#F1F5F9] text-[#334155]",
};

export function MasterActivityPortal() {
  const { auditLogs, mailLogs } = useCrmStore();
  const [filter, setFilter] = useState<FeedFilter>("All");

  const unifiedFeed = useMemo<UnifiedEvent[]>(() => {
    const fromAudit: UnifiedEvent[] = auditLogs.map((a) => {
      const cat: Exclude<FeedFilter, "All"> =
        a.targetType === "Document"
          ? "Document"
          : a.targetType === "Invoice"
            ? "Invoice"
            : a.targetType === "Commission"
              ? "Commission"
              : "Application";

      const href =
        cat === "Invoice"
          ? "/admin/payments"
          : cat === "Commission"
            ? "/admin/commissions"
            : a.targetType === "Partner"
              ? "/admin/vendors"
              : a.targetType === "MasterData"
                ? "/admin/master-data"
                : "/admin/applications";

      return {
        id: a.id,
        category: cat,
        title: a.action,
        detail: a.summary,
        actor: `${a.actorName} (${a.actorRole})`,
        ref: a.targetRef,
        timeLabel: formatDateTime(a.timestamp),
        sortKey: a.timestamp,
        href,
      };
    });

    const fromMail: UnifiedEvent[] = mailLogs.map((m, idx) => ({
      id: `mail-ev-${m.id}`,
      category: "Email",
      title: m.subject,
      detail: m.bodyPreview,
      actor: `${m.fromRole} → ${m.toRole}`,
      ref: m.appRef ?? "Email",
      timeLabel: m.sentAt,
      sortKey: `0-${String(mailLogs.length - idx).padStart(4, "0")}`,
      href: "/admin/applications",
    }));

    return [...fromAudit, ...fromMail].filter(
      (ev) => filter === "All" || ev.category === filter
    );
  }, [auditLogs, mailLogs, filter]);

  const filters: Array<{ key: FeedFilter; label: string }> = [
    { key: "All", label: "All Updates" },
    { key: "Application", label: "Applications" },
    { key: "Document", label: "Documents" },
    { key: "Invoice", label: "Invoices & Payments" },
    { key: "Commission", label: "Commissions" },
    { key: "Email", label: "Emails" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="inline-flex items-center gap-2 text-xl font-bold text-[#0F172A]">
              <Activity className="size-5 text-[#6D28D9]" />
              Global Activity Centre
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              One live feed of all student applications, document checks, offers, invoices, settlements, and emails.
            </p>
          </div>
          <Link
            href="/admin/audit-logs"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-4 text-sm font-semibold text-[#5B21B6] hover:bg-[#EDE9FE] shrink-0"
          >
            <ShieldCheck className="size-4" />
            Full Audit Trail
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                filter === f.key
                  ? "bg-[#6D28D9] text-white shadow-2xs"
                  : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Consolidated Feed */}
      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 flex items-center justify-between">
          <p className="text-sm font-semibold text-[#0F172A]">
            Recent Platform Activity ({unifiedFeed.length})
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {unifiedFeed.map((ev) => {
            const Icon =
              ev.category === "Invoice"
                ? CreditCard
                : ev.category === "Commission"
                  ? Percent
                  : ev.category === "Email"
                    ? Mail
                    : FileCheck2;

            return (
              <div
                key={ev.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#F5F3FF]/35 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          CATEGORY_STYLE[ev.category]
                        )}
                      >
                        {ev.category}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#5B21B6]">
                        {ev.ref}
                      </span>
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {ev.title}
                      </span>
                    </div>
                    <p className="text-sm text-[#334155]">{ev.detail}</p>
                    <p className="text-xs text-[#64748B]">
                      {ev.actor} · {ev.timeLabel}
                    </p>
                  </div>
                </div>

                <Link
                  href={ev.href}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-xs font-semibold text-[#5B21B6] hover:bg-[#F5F3FF]"
                >
                  Open
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
