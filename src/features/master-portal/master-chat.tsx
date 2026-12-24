"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRoleContext } from "@/features/authentication/role-context";
import { formatChatTime } from "@/lib/utils/format";
import { MessageSquare, Plus, Search, Send } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

export function MasterChatPortal() {
  const { activeUser } = useRoleContext();
  const {
    partners,
    chatThreads,
    startChatThread,
    replyChatThread,
    refreshChatThreads,
    markThreadRead,
  } = useCrmStore();

  const [selectedId, setSelectedId] = useState<string>(
    chatThreads[0]?.id ?? ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  const [recipient, setRecipient] = useState(
    partners[0] ? `${partners[0].name} (${partners[0].partnerCode})` : "Partner"
  );
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refreshChatThreads();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [refreshChatThreads]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chatThreads.filter(
      (t) =>
        !q ||
        t.subject.toLowerCase().includes(q) ||
        t.recipient.toLowerCase().includes(q)
    );
  }, [chatThreads, searchQuery]);

  const activeThread =
    chatThreads.find((t) => t.id === selectedId) ?? chatThreads[0] ?? null;

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    replyChatThread(activeThread.id, replyText, {
      senderName: (activeUser.fullName || "Super Admin"),
      senderRole: "admin",
    });
    setReplyText("");
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) return;
    const created = startChatThread({
      recipient,
      subject: subject.trim(),
      message: messageBody.trim(),
      senderName: (activeUser.fullName || "Super Admin"),
      senderRole: "admin",
      linkToGchat: true,
    });
    setSelectedId(created.id);
    setSubject("");
    setMessageBody("");
    setNewOpen(false);
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
      <div className="border-b md:border-b-0 md:border-r border-[#E5E7EB] md:col-span-4 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F1F5F9] px-4 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <MessageSquare className="size-4 text-[#6D28D9]" />
            Central Chat (GChat)
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setNewOpen(true)}
            className="h-7 rounded-full bg-[#6D28D9] px-3 text-[11px] font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
          >
            <Plus className="mr-1 size-3" />
            New Chat
          </Button>
        </div>

        <div className="border-b border-[#E5E7EB] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#475569]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search threads..."
              className="h-8.5 rounded-full pl-8 text-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F3F4F6]">
          {filtered.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelectedId(t.id);
                markThreadRead(t.id);
              }}
              className={cn(
                "w-full px-4 py-3 text-left transition-colors cursor-pointer",
                activeThread?.id === t.id
                  ? "bg-[#F5F3FF]"
                  : "hover:bg-[#F8FAFC]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#0F172A]">
                  {t.recipient}
                </p>
                <span className="text-[10px] text-[#475569]">{t.updatedAt}</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[#334155]">
                {t.subject}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-8 flex flex-col">
        {activeThread ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  {activeThread.subject}
                </p>
                <p className="text-xs text-[#475569]">
                  With {activeThread.recipient}
                </p>
              </div>
              <span className="rounded-full border border-[#C4B5FD] bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                {activeThread.channel}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#E5ECF4]/50">
              {activeThread.messages.map((m) => {
                const isMasterSide = m.senderRole === "admin";
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-lg rounded-xl border px-4 py-3 text-xs shadow-2xs",
                      isMasterSide
                        ? "ml-auto border-[#6D28D9] bg-[#6D28D9] text-white"
                        : "border-[#E5E7EB] bg-white text-[#0F172A]"
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between gap-4 text-[10px] opacity-80">
                      <span className="font-semibold">{m.senderName}</span>
                      <span>{formatChatTime(m.sentAt)}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {m.body}
                    </p>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleReply}
              className="border-t border-[#E5E7EB] bg-white p-3 flex items-center gap-2"
            >
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to Vendor / GChat Space..."
                className="h-9 text-xs"
              />
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
                Send
              </Button>
            </form>
          </>
        ) : null}
      </div>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#DDD6FE] bg-[#EDE9FE]/60 px-5 py-3.5">
            <DialogTitle className="text-sm font-bold text-[#4C1D95]">
              Start Partner / Central Conversation
            </DialogTitle>
          </div>
          <form onSubmit={handleCreate} className="p-5 space-y-4 text-xs">
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Partner / Recipient
              </label>
              <select
                aria-label="Recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
              >
                {partners.map((p) => (
                  <option
                    key={p.id}
                    value={`${p.name} (${p.partnerCode})`}
                  >
                    {p.name} ({p.partnerCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Subject
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Message
              </label>
              <Textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                rows={4}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
              >
                Start Chat
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
