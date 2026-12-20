"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { cn } from "cn";

export function FloatingGchatPopup() {
  const pathname = usePathname();
  const { activeRole } = useRoleContext();
  const { chatThreads, vendorProfile, replyChatThread, markThreadRead } =
    useCrmStore();

  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [draft, setDraft] = useState("");

  const activeThread = useMemo(() => {
    if (selectedId) {
      return chatThreads.find((t) => t.id === selectedId) ?? chatThreads[0];
    }
    return chatThreads[0];
  }, [chatThreads, selectedId]);

  const unreadCount = chatThreads.filter((t) => t.unread).length;

  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/forgot-password")
  ) {
    return null;
  }

  function senderMeta() {
    if (activeRole === "master_admin") {
      return { senderName: "Super Admin (Central)", senderRole: "admin" as const };
    }
    if (activeRole === "read_master" || activeRole === "c_verification") {
      return { senderName: "Central Operations", senderRole: "operation" as const };
    }
    return {
      senderName: vendorProfile.vendorName,
      senderRole: "vendor" as const,
    };
  }

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next && activeThread?.unread) {
      markThreadRead(activeThread.id);
    }
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    replyChatThread(activeThread.id, draft, senderMeta());
    setDraft("");
  }

  const inboxHref =
    activeRole === "vendor" ? "/vendor/messages" : "/admin/notifications";

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[calc(100vw-2rem)] sm:w-[360px] rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#DBEAFE] bg-[#EFF6FF] px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                  <MessageSquare className="size-3.5" />
                </span>
                <p className="text-xs font-bold text-[#1E3A8A] truncate">
                  Central &amp; GChat Desk
                </p>
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-[#1D4ED8]">
                <CheckCircle2 className="size-3" />
                Linked to Google Chat Space
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href={inboxHref}
                onClick={() => setOpen(false)}
                title="Open full chat inbox"
                className="inline-flex size-7 items-center justify-center rounded-lg text-[#1D4ED8] hover:bg-white/80"
              >
                <ExternalLink className="size-3.5" />
              </Link>
              <button
                type="button"
                aria-label="Close floating chat"
                onClick={() => setOpen(false)}
                className="inline-flex size-7 items-center justify-center rounded-lg text-[#475569] hover:bg-white/80 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Thread Switcher */}
          {chatThreads.length > 1 && (
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
              <select
                aria-label="Select chat conversation"
                value={activeThread?.id ?? ""}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  markThreadRead(e.target.value);
                }}
                className="h-7 w-full rounded-lg border border-[#E2E8F0] bg-white px-2 text-[11px] font-medium text-[#0F172A]"
              >
                {chatThreads.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.recipient} — {t.subject}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Messages */}
          <div className="h-64 overflow-y-auto bg-[#F8FAFC] p-3.5 space-y-2.5">
            {activeThread ? (
              activeThread.messages.map((m) => {
                const isOwn =
                  (activeRole === "vendor" && m.senderRole === "vendor") ||
                  (activeRole !== "vendor" && m.senderRole !== "vendor");

                return (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-[85%] rounded-xl px-3 py-2 text-xs shadow-2xs",
                      isOwn
                        ? "ml-auto bg-[#2563EB] text-white"
                        : "border border-[#E2E8F0] bg-white text-[#0F172A]"
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center justify-between gap-2 text-[10px]",
                        isOwn ? "text-[#DBEAFE]" : "text-[#64748B]"
                      )}
                    >
                      <span className="font-semibold truncate">{m.senderName}</span>
                      <span>{m.sentAt}</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                      {m.body}
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-xs text-[#64748B]">
                No messages yet.
              </p>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-2.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message Central / GChat..."
              className="h-8 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send GChat message"
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Send className="size-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={handleToggle}
        className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-[#1D4ED8] transition-all cursor-pointer"
      >
        <MessageSquare className="size-4" />
        <span>GChat</span>
        {unreadCount > 0 && (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#2563EB]">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
