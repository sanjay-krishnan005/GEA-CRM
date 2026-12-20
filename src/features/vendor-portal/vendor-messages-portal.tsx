"use client";

import React, { useMemo, useState } from "react";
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
  const { conversations, startConversation, replyToConversation } =
    useVendorPortal();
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
    <div className="rounded-xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
      {/* Left Conversations Pane */}
      <div className="border-b md:border-b-0 md:border-r border-[#E2E8F0] md:col-span-4 flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <MessageSquare className="size-4 text-[#2563EB]" />
            Conversations
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setNewChatOpen(true)}
            className="h-7 rounded-full bg-[#2563EB] px-3 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="mr-1 size-3" />
            New Chat
          </Button>
        </div>

        <div className="border-b border-[#F1F5F9] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="h-8.5 rounded-full border-[#E2E8F0] bg-[#F8FAFC] pl-8 text-xs focus-visible:bg-white"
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
                  selectedId === conv.id ? "bg-[#EFF6FF]" : "hover:bg-[#F8FAFC]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[#0F172A]">
                    {conv.recipient}
                  </span>
                  <span className="text-[10px] text-[#475569] shrink-0">
                    {conv.updatedAt}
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
            <div className="flex size-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
              <MessageSquare className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                Select a Conversation
              </p>
              <p className="mt-0.5 text-xs text-[#475569]">
                Choose an existing thread from the left pane or start a new inquiry to get direct assistance.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setNewChatOpen(true)}
              className="h-8 rounded-full bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
            >
              Start New Conversation
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
              <div>
                <p className="text-xs font-bold text-[#0F172A]">
                  {activeThread.subject}
                </p>
                <p className="text-[11px] text-[#475569]">
                  With {activeThread.recipient}
                </p>
              </div>
              <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
                {activeThread.channel}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-lg rounded-xl border px-4 py-3 text-xs",
                    msg.senderRole === "vendor"
                      ? "ml-auto border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#E2E8F0] bg-white text-[#0F172A]"
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-4 text-[10px] opacity-75">
                    <span className="font-semibold">{msg.senderName}</span>
                    <span>{msg.sentAt}</span>
                  </div>
                  <p className="leading-relaxed">{msg.body}</p>
                  {msg.attachmentName && (
                    <p className="mt-2 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 font-mono text-[10px]">
                      <Paperclip className="size-3" />
                      {msg.attachmentName}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSendReply}
              className="border-t border-[#E2E8F0] bg-white p-3 flex items-center gap-2"
            >
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="h-9 rounded-lg border-[#94A3B8] bg-[#F8FAFC] text-xs"
              />
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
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
          className="sm:max-w-md rounded-xl bg-white p-0 overflow-hidden border-[#E2E8F0]"
        >
          <div className="flex items-center justify-between bg-[#EFF6FF] border-b border-[#DBEAFE] px-5 py-3.5 text-[#1E3A8A]">
            <DialogTitle className="flex items-center gap-2 text-xs font-semibold text-[#1E3A8A]">
              <MessageSquare className="size-3.5 text-[#2563EB]" />
              Start New Conversation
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
            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                RECIPIENT *
              </label>
              <select
                aria-label="Conversation recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="h-9 w-full rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#111111]"
              >
                <option value="GEA-SK Administration">
                  GEA-SK Administration
                </option>
                {PARTNER_UNIVERSITIES.map((uni) => (
                  <option key={uni.id} value={uni.name}>
                    {uni.name} Admissions
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-[#475569]">
                Select a partner university to reach their admission office directly, or choose GEA-SK Administration for general support.
              </p>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                CONVERSATION TITLE / SUBJECT *
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Application Inquiry APP-2026-0001, Visa Questions..."
                className="h-9 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                MESSAGE *
              </label>
              <Textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Write your message details here..."
                className="min-h-20 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#1E293B]">
                ATTACHMENT (OPTIONAL)
              </label>
              <div className="flex h-9 items-center gap-2 rounded-md border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs">
                <label className="cursor-pointer rounded border border-[#D1D5DB] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#111111] hover:bg-[#E5E7EB]">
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
                <span className="truncate text-[#475569]">
                  {attachmentName ?? "No file chosen"}
                </span>
              </div>
              <p className="text-[10px] text-[#475569]">
                PDF, DOCX, Images, ZIP up to 15MB.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewChatOpen(false)}
                className="h-8 rounded-md border-[#94A3B8] bg-[#F8FAFC] text-xs cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-8 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Send className="mr-1.5 size-3" />
                Start Conversation
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
