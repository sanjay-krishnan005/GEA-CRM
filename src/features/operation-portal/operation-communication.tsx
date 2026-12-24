"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRoleContext } from "@/features/authentication/role-context";
import { formatChatTime } from "@/lib/utils/format";
import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Plus,
  Send,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

export function OperationCommunicationPortal() {
  const { activeUser } = useRoleContext();
  const {
    applications,
    partners,
    chatThreads,
    mailLogs,
    startChatThread,
    replyChatThread,
    refreshChatThreads,
    markThreadRead,
    sendMailWithCopy,
  } = useCrmStore();

  const [tab, setTab] = useState<"chat" | "email">("chat");
  const [selectedId, setSelectedId] = useState<string>(
    chatThreads[0]?.id ?? ""
  );
  const [replyText, setReplyText] = useState("");

  // Tracked email form state
  const [appId, setAppId] = useState(applications[0]?.id ?? "");
  const [toRole, setToRole] = useState<"Vendor" | "University">("Vendor");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (tab !== "chat") return;
    const timer = window.setInterval(() => {
      void refreshChatThreads();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [tab, refreshChatThreads]);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === selectedId) ?? chatThreads[0] ?? null,
    [chatThreads, selectedId]
  );

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    replyChatThread(activeThread.id, replyText, {
      senderName: (activeUser.fullName || "Operations"),
      senderRole: "operation",
    });
    setReplyText("");
  }

  function handleQuickNewThread() {
    const partner = partners[0];
    const created = startChatThread({
      recipient: partner ? `${partner.name} (${partner.partnerCode})` : "Partner",
      subject: "Verification Follow-up",
      message: "Hello, please check the updated document checklist.",
      senderName: (activeUser.fullName || "Operations"),
      senderRole: "operation",
      linkToGchat: true,
    });
    setSelectedId(created.id);
    setNotice("Started new Operations chat thread.");
  }

  function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    const app = applications.find((a) => a.id === appId);
    const partnerEmail =
      partners.find((p) => p.id === app?.partnerId)?.email ??
      partners[0]?.email ??
      "partner@gea-sk.com";
    sendMailWithCopy({
      applicationId: app?.id,
      appRef: app?.appRef,
      fromRole: "Operation",
      fromEmail: activeUser.email || "operations@gea-sk.com",
      toRole,
      toEmail: toRole === "Vendor" ? partnerEmail : "",
      subject: subject.trim(),
      bodyPreview: body.trim(),
      ccCentral: true,
    });
    setSubject("");
    setBody("");
    setNotice(
      `Email sent to ${toRole} and copied automatically to Central Audit.`
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">Communication</h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Message partners and university admissions desks or send tracked emails.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F8FAFC] p-1">
          <button
            type="button"
            onClick={() => setTab("chat")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "chat"
                ? "bg-[#0F766E] text-white"
                : "text-[#475569] hover:text-[#0F172A]"
            )}
          >
            Chat ({chatThreads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("email")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "email"
                ? "bg-[#0F766E] text-white"
                : "text-[#475569] hover:text-[#0F172A]"
            )}
          >
            Tracked Emails ({mailLogs.length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {tab === "chat" ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
          <div className="border-b md:border-b-0 md:border-r border-[#E5E7EB] md:col-span-4 flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3.5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <MessageSquare className="size-4 text-[#0F766E]" />
                Conversations
              </span>
              <Button
                type="button"
                size="sm"
                onClick={handleQuickNewThread}
                className="h-8 rounded-full bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59] cursor-pointer"
              >
                <Plus className="mr-1 size-3.5" />
                New
              </Button>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {chatThreads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(t.id);
                    markThreadRead(t.id);
                  }}
                  className={cn(
                    "w-full px-4 py-3.5 text-left transition-colors cursor-pointer",
                    activeThread?.id === t.id
                      ? "bg-[#CCFBF1]/60"
                      : "hover:bg-[#F8FAFC]"
                  )}
                >
                  <p className="text-sm font-semibold text-[#0F172A] truncate">
                    {t.recipient}
                  </p>
                  <p className="text-xs text-[#475569] truncate">{t.subject}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col">
            {activeThread ? (
              <>
                <div className="border-b border-[#E5E7EB] px-5 py-3.5">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {activeThread.subject}
                  </p>
                  <p className="text-xs text-[#475569]">
                    {activeThread.recipient} · {activeThread.channel}
                  </p>
                </div>
                <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8FAFC]">
                  {activeThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn(
                        "max-w-lg rounded-xl border px-4 py-3 text-sm",
                        m.senderRole === "operation"
                          ? "ml-auto border-[#0F766E] bg-[#0F766E] text-white"
                          : "border-[#E5E7EB] bg-white text-[#0F172A]"
                      )}
                    >
                      <div className="mb-1 flex items-center justify-between gap-4 text-xs opacity-80">
                        <span className="font-semibold">{m.senderName}</span>
                        <span>{formatChatTime(m.sentAt)}</span>
                      </div>
                      <p className="leading-relaxed">{m.body}</p>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={handleReply}
                  className="border-t border-[#E5E7EB] bg-white p-3 flex items-center gap-2"
                >
                  <Input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a message..."
                    className="h-10 rounded-xl text-sm"
                  />
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
                  >
                    <Send className="mr-1.5 size-4" />
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#475569]">
                Select a conversation to view messages.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <Mail className="size-4 text-[#0F766E]" />
                Email History ({mailLogs.length})
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {mailLogs.map((m) => (
                <div key={m.id} className="p-4 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {m.subject}
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#166534]">
                      {m.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#334155]">{m.bodyPreview}</p>
                  <p className="text-xs text-[#475569]">
                    {m.fromRole} → {m.toRole} ({m.toEmail}) · {m.sentAt}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSendEmail}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-5 space-y-4 self-start"
          >
            <h3 className="text-base font-semibold text-[#0F172A]">
              Send Email Update
            </h3>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Student Application
              </label>
              <select
                aria-label="Select application"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-sm text-[#0F172A]"
              >
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appRef} — {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Send To
              </label>
              <select
                aria-label="Email recipient role"
                value={toRole}
                onChange={(e) =>
                  setToRole(e.target.value as "Vendor" | "University")
                }
                className="h-10 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-sm text-[#0F172A]"
              >
                <option value="Vendor">Vendor / Partner</option>
                <option value="University">University Admissions</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Subject *
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Missing marksheet or offer update"
                className="h-10 text-sm"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1E293B]">
                Message *
              </label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write a clear message..."
                rows={3}
                className="text-sm"
                required
              />
            </div>
            <Button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#115E59] cursor-pointer"
            >
              <Send className="mr-1.5 size-4" />
              Send Email
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
