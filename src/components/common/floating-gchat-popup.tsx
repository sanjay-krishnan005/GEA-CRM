"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import {
  CONSOLE_THEMES,
  type ConsoleRoleKey,
} from "@/components/layout/workspace-shell";
import { formatChatTime } from "@/lib/utils/format";
import { cn } from "cn";

export function FloatingGchatPopup() {
  const pathname = usePathname();
  const { activeRole, activeUser } = useRoleContext();
  const { chatThreads, activePartner, vendorProfile, startChatThread, replyChatThread, refreshChatThreads, markThreadRead } =
    useCrmStore();

  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const [draft, setDraft] = useState("");

  const roleKey: ConsoleRoleKey = pathname?.startsWith("/operation")
    ? "operation"
    : pathname?.startsWith("/university")
      ? "university"
      : pathname?.startsWith("/vendor")
        ? "vendor"
        : pathname?.startsWith("/admin")
          ? "master_admin"
          : activeRole === "master_admin"
            ? "master_admin"
            : activeRole === "operation"
              ? "operation"
              : activeRole === "university"
                ? "university"
                : "vendor";
  const theme = CONSOLE_THEMES[roleKey];

  const scopedThreads = useMemo(() => {
    if (roleKey === "university") {
      return chatThreads.filter(
        (t) =>
          t.recipient.toLowerCase().includes("university") ||
          t.recipient.toLowerCase().includes("gea operations") ||
          t.messages.some((m) => m.senderRole === "university")
      );
    }
    return chatThreads;
  }, [chatThreads, roleKey]);

  const activeThread = useMemo(() => {
    if (selectedId) {
      return scopedThreads.find((t) => t.id === selectedId) ?? scopedThreads[0];
    }
    return scopedThreads[0];
  }, [scopedThreads, selectedId]);

  const unreadCount = scopedThreads.filter((t) => t.unread).length;

  const isInlineChatRoute =
    pathname.startsWith("/university/communication") ||
    pathname.startsWith("/operation/communication") ||
    pathname.startsWith("/vendor/messages") ||
    pathname.startsWith("/admin/chat");

  const isHiddenRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/forgot-password") ||
    isInlineChatRoute;

  useEffect(() => {
    if (!open || isHiddenRoute) return;
    void refreshChatThreads();
    const timer = window.setInterval(() => {
      void refreshChatThreads();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [open, isHiddenRoute, refreshChatThreads]);

  if (isHiddenRoute) {
    return null;
  }

  function senderMeta() {
    if (roleKey === "master_admin") {
      return {
        senderName: activeUser.fullName || "Super Admin",
        senderRole: "admin" as const,
      };
    }
    if (roleKey === "operation") {
      return {
        senderName: activeUser.fullName || "Operations",
        senderRole: "operation" as const,
      };
    }
    if (roleKey === "university") {
      return {
        senderName:
          activeUser.fullName ||
          activeUser.organizationName ||
          "Admissions",
        senderRole: "university" as const,
      };
    }
    const partnerLabel = vendorProfile.vendorName || activePartner.name;
    const vendorName =
      partnerLabel && activeUser.fullName && partnerLabel !== activeUser.fullName
        ? `${activeUser.fullName} · ${partnerLabel}`
        : activeUser.fullName || partnerLabel || "Partner";
    return {
      senderName: vendorName,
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
    const text = draft.trim();
    if (!text) return;
    const meta = senderMeta();
    if (!activeThread) {
      const created = startChatThread({
        recipient: "GEA Central & Operations",
        subject: "Quick CRM Chat",
        message: text,
        senderName: meta.senderName,
        senderRole: meta.senderRole,
        linkToGchat: true,
      });
      setSelectedId(created.id);
      setDraft("");
      return;
    }
    replyChatThread(activeThread.id, text, meta);
    setDraft("");
  }

  const inboxHref =
    roleKey === "vendor"
      ? "/vendor/messages"
      : roleKey === "operation"
        ? "/operation/communication"
        : roleKey === "university"
          ? "/university/communication"
          : "/admin/chat";

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[calc(100vw-2rem)] sm:w-[360px] rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div
            className={cn(
              "flex items-center justify-between border-b px-4 py-3",
              theme.softBg,
              theme.softBorder
            )}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex size-6 items-center justify-center rounded-lg text-white",
                    theme.accentBg
                  )}
                >
                  <MessageSquare className="size-3.5" />
                </span>
                <p className="text-xs font-semibold text-[#0F172A] truncate">
                  Central &amp; GChat Desk
                </p>
              </div>
              <p
                className={cn(
                  "mt-0.5 flex items-center gap-1 text-[11px] font-medium",
                  theme.softText
                )}
              >
                <CheckCircle2 className="size-3" />
                Linked to Google Chat Space
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href={inboxHref}
                onClick={() => setOpen(false)}
                title="Open full chat inbox"
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-lg hover:bg-white/80",
                  theme.softText
                )}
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
          {scopedThreads.length > 1 && (
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
              <select
                aria-label="Select chat conversation"
                value={activeThread?.id ?? ""}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  markThreadRead(e.target.value);
                }}
                className="h-7 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#0F172A]"
              >
                {scopedThreads.map((t) => (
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
                  (roleKey === "vendor" && m.senderRole === "vendor") ||
                  (roleKey === "university" && m.senderRole === "university") ||
                  (roleKey === "master_admin" && m.senderRole === "admin") ||
                  (roleKey === "operation" && m.senderRole === "operation");

                return (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-[85%] rounded-xl px-3 py-2 text-xs shadow-2xs",
                      isOwn
                        ? cn(theme.accentBg, "ml-auto text-white")
                        : "border border-[#E2E8F0] bg-white text-[#0F172A]"
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center justify-between gap-2 text-[11px]",
                        isOwn ? "text-white/85" : "text-[#475569]"
                      )}
                    >
                      <span className="font-semibold truncate">{m.senderName}</span>
                      <span>{formatChatTime(m.sentAt)}</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                      {m.body}
                    </p>
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-xs text-[#475569]">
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
              className="h-8 flex-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#475569] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send GChat message"
              className={cn(
                "inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-white cursor-pointer",
                theme.accentBg,
                theme.accentHover
              )}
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
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition-all cursor-pointer",
          theme.accentBg,
          theme.accentHover
        )}
      >
        <MessageSquare className="size-4" />
        <span>GChat</span>
        {unreadCount > 0 && (
          <span
            className={cn(
              "inline-flex size-4 items-center justify-center rounded-full bg-white text-[11px] font-bold",
              theme.accentText
            )}
          >
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
