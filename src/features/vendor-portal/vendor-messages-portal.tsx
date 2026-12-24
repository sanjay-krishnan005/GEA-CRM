"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { formatChatTime } from "@/lib/utils/format";
import {
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  X,
} from "lucide-react";
import { PARTNER_UNIVERSITIES } from "@/features/vendor-portal/mock-vendor-data";
import { useVendorPortal } from "@/features/vendor-portal/vendor-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

export function VendorMessagesPortal() {
  const { refreshChatThreads } = useCrmStore();
  const { conversations, startConversation, replyToConversation } =
    useVendorPortal();

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refreshChatThreads();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [refreshChatThreads]);
  const [selectedId, setSelectedId] = useState<string | null>(
    conversations[0]?.id ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);

  // Modal state
  const [recipient, setRecipient] = useState("GEA-SK Administration");
  const [subject, setSubject] = useState("");
  const [messageBody, setMessageBody] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | undefined>(
    undefined
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter(
      (c) =>
        !q ||
        c.subject.toLowerCase().includes(q) ||
        c.recipient.toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  const activeThread =
    conversations.find((c) => c.id === selectedId) ?? null;

  function handleCreateConversation(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) return;
    const created = startConversation({
      recipient,
      subject: subject.trim(),
      message: messageBody.trim(),
      attachmentName,
    });
    setSelectedId(created.id);
    setSubject("");
    setMessageBody("");
    setAttachmentName(undefined);
    setNewChatOpen(false);
  }

  function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    replyToConversation(activeThread.id, replyText);
    setReplyText("");
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
      {/* Left Conversations Pane */}
      <div className="border-b md:border-b-0 md:border-r border-[#E5E7EB] md:col-span-4 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <MessageSquare className="size-4 text-[#1A73E8]" />
            Conversations
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setNewChatOpen(true)}
            className="h-8 rounded-full bg-[#1A73E8] px-3 text-xs font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
          >
            <Plus className="mr-1 size-3.5" />
            New Chat
          </Button>
        </div>

        <div className="border-b border-[#F1F5F9] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="h-9 rounded-full border-[#E5E7EB] bg-[#F8FAFC] pl-8 text-sm focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F5F9]">
          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-[#475569]">
              <MessageSquare className="mb-2 size-6 text-[#CBD5E1]" />
              No conversations found.
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => setSelectedId(conv.id)}
                className={cn(
                  "w-full px-4 py-3 text-left transition-colors cursor-pointer",
                  selectedId === conv.id ? "bg-[#E8F0FE]" : "hover:bg-[#F8FAFC]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#0F172A]">
                    {conv.recipient}
                  </span>
                  <span className="text-xs text-[#475569] shrink-0">
                    {formatChatTime(conv.updatedAt)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#475569]">
                  {conv.subject}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right Thread Pane */}
      <div className="md:col-span-8 flex flex-col">
        {!activeThread ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-[#E8F0FE] text-[#1A73E8]">
              <MessageSquare className="size-5" />
            </div>
            <div>
              <p className="text-base font-semibold text-[#0F172A]">
                Select a Conversation
              </p>
              <p className="mt-0.5 text-sm text-[#475569]">
                Pick a chat on the left or start a new message with GEA Operations.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="h-9 rounded-full bg-[#1A73E8] px-4 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
            >
              Start New Chat
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-5 py-3.5">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {activeThread.subject}
                </p>
                <p className="text-xs text-[#475569]">
                  With {activeThread.recipient}
                </p>
              </div>
              <span className="rounded-full border border-[#BFDBFE] bg-[#E8F0FE] px-3 py-0.5 text-xs font-medium text-[#1967D2]">
                {activeThread.channel}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-lg rounded-xl border px-4 py-3 text-sm",
                    msg.senderRole === "vendor"
                      ? "ml-auto border-[#1A73E8] bg-[#1A73E8] text-white"
                      : "border-[#E5E7EB] bg-white text-[#0F172A]"
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-4 text-xs opacity-80">
                    <span className="font-semibold">{msg.senderName}</span>
                    <span>{formatChatTime(msg.sentAt)}</span>
                  </div>
                  <p className="leading-relaxed">{msg.body}</p>
                  {msg.attachmentName && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 font-mono text-xs">
                      <Paperclip className="size-3" />
                      {msg.attachmentName}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendReply}
              className="border-t border-[#E5E7EB] bg-white p-3 flex items-center gap-2"
            >
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="h-10 rounded-xl border-[#E5E7EB] bg-[#F8FAFC] text-sm"
              />
              <Button
                type="submit"
                className="h-10 rounded-xl bg-[#1A73E8] px-4 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
              >
                <Send className="mr-1.5 size-4" />
                Send
              </Button>
            </form>
          </>
        )}
      </div>

      {/* Start New Conversation Modal */}
      <Dialog open={newChatOpen} onOpenChange={setNewChatOpen}>
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-md rounded-2xl bg-white p-0 overflow-hidden border-[#E5E7EB]"
        >
          <div className="flex items-center justify-between bg-[#E8F0FE] border-b border-[#BFDBFE] px-5 py-3.5 text-[#1967D2]">
            <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-[#1967D2]">
              <MessageSquare className="size-4 text-[#1A73E8]" />
              Start New Chat
            </DialogTitle>
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setNewChatOpen(false)}
              className="text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={handleCreateConversation} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Recipient *
              </label>
              <select
                aria-label="Conversation recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 text-sm text-[#111111]"
              >
                <option value="GEA-SK Administration">
                  GEA-SK Central Operations
                </option>
                {PARTNER_UNIVERSITIES.map((uni) => (
                  <option key={uni.id} value={uni.name}>
                    {uni.name} Admissions
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Subject *
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Application Inquiry or Document Update"
                className="h-10 rounded-lg border-[#E5E7EB] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Message *
              </label>
              <Textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Write your message here..."
                className="min-h-20 rounded-lg border-[#E5E7EB] bg-[#F8FAFC] text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Attachment (Optional)
              </label>
              <div className="flex h-10 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 text-sm">
                <label className="cursor-pointer rounded border border-[#D1D5DB] bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-[#111111] hover:bg-[#E5E7EB]">
                  Choose File
                  <input
                    type="file"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setAttachmentName(f.name);
                    }}
                    className="sr-only"
                  />
                </label>
                <span className="truncate text-xs text-[#475569]">
                  {attachmentName ?? "No file chosen"}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewChatOpen(false)}
                className="h-9 rounded-xl border-[#E5E7EB] bg-[#F8FAFC] text-sm cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-xl bg-[#1A73E8] px-4 text-sm font-semibold text-white hover:bg-[#1557B0] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
                Send Message
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
