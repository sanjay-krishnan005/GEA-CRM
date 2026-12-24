"use client";

import React, { useEffect, useMemo, useState } from "react";
import { formatChatTime } from "@/lib/utils/format";
import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
} from "lucide-react";
import { cn } from "cn";
import { useRoleContext } from "@/features/authentication/role-context";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function UniversityCommunicationPortal() {
  const { activeUser } = useRoleContext();
  const {
    applications,
    chatThreads,
    mailLogs,
    startChatThread,
    replyChatThread,
    refreshChatThreads,
    markThreadRead,
    sendMailWithCopy,
  } = useCrmStore();

  const visibleApplications = useMemo(
    () =>
      applications.filter(
        (a) =>
          a.status !== "Draft" &&
          a.status !== "Pending Verification" &&
          a.status !== "Resubmit Requested" &&
          (a.workflowStage === "University" ||
            a.workflowStage === "Offer Received" ||
            a.workflowStage === "Commission Statement" ||
            a.workflowStage === "Review & Settlement" ||
            a.status === "Verified by GEA-SK" ||
            a.status === "Approved Offers" ||
            (Boolean(a.offerStatus) && a.offerStatus !== "Pending"))
      ),
    [applications]
  );

  // Strict confidentiality: never expose partner/vendor threads inside University Portal
  const universityThreads = useMemo(
    () =>
      chatThreads.filter(
        (t) =>
          t.recipient.toLowerCase().includes("university") ||
          t.recipient.toLowerCase().includes("gea operations") ||
          t.messages.some((m) => m.senderRole === "university")
      ),
    [chatThreads]
  );

  // Strict confidentiality: only show emails addressed to or sent by University
  const universityMails = useMemo(
    () =>
      mailLogs.filter(
        (m) => m.fromRole === "University" || m.toRole === "University"
      ),
    [mailLogs]
  );

  const [tab, setTab] = useState<"chat" | "email">("chat");
  const [selectedId, setSelectedId] = useState<string>(
    universityThreads[0]?.id ?? ""
  );
  const [replyText, setReplyText] = useState("");

  // Tracked email form state
  const [appId, setAppId] = useState(visibleApplications[0]?.id ?? "");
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
    () =>
      universityThreads.find((t) => t.id === selectedId) ??
      universityThreads[0] ??
      null,
    [universityThreads, selectedId]
  );

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    replyChatThread(activeThread.id, replyText, {
      senderName: activeUser.fullName || "Admissions Office",
      senderRole: "university",
    });
    setReplyText("");
  }

  function handleStartOperationsChat() {
    const created = startChatThread({
      recipient: "GEA Operations Team",
      subject: "Admissions Application Inquiry",
      message:
        "Hello GEA Operations team, we have an update on a received student application.",
      senderName: activeUser.fullName || "Admissions Office",
      senderRole: "university",
      linkToGchat: true,
    });
    setSelectedId(created.id);
    setNotice("Started conversation with GEA Operations.");
  }

  function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    const app = visibleApplications.find((a) => a.id === appId);
    sendMailWithCopy({
      applicationId: app?.id,
      appRef: app?.appRef,
      fromRole: "University",
      fromEmail: activeUser.email || "admissions@kth.se",
      toRole: "Central (Super Admin & Operation)",
      toEmail: "operations@gea-sk.com",
      subject: subject.trim(),
      bodyPreview: body.trim(),
      ccCentral: true,
    });
    setSubject("");
    setBody("");
    setNotice("Email sent to GEA Operations with Central Audit copy.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">Communication</h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Contact GEA Operations directly regarding student applications and admission decisions.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F8FAFC] p-1">
          <button
            type="button"
            onClick={() => setTab("chat")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "chat"
                ? "bg-[#B45309] text-white"
                : "text-[#475569] hover:text-[#0F172A]"
            )}
          >
            Chat ({universityThreads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("email")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "email"
                ? "bg-[#B45309] text-white"
                : "text-[#475569] hover:text-[#0F172A]"
            )}
          >
            Tracked Emails ({universityMails.length})
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs font-medium text-[#78350F]">
        <ShieldCheck className="size-4 shrink-0 text-[#B45309]" />
        All messages and emails route securely through GEA Operations. Recruitment partner identities remain confidential.
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {tab === "chat" ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
          <div className="border-b md:border-b-0 md:border-r border-[#E5E7EB] md:col-span-4 flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3.5">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <MessageSquare className="size-4 text-[#B45309]" />
                Conversations
              </span>
              <Button
                type="button"
                size="sm"
                onClick={handleStartOperationsChat}
                className="h-8 rounded-full bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
              >
                <Plus className="mr-1 size-3.5" />
                New
              </Button>
            </div>
            <div className="divide-y divide-[#F1F5F9]">
              {universityThreads.length === 0 ? (
                <div className="p-6 text-center space-y-3">
                  <p className="text-sm text-[#475569]">
                    No admissions chats started yet.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleStartOperationsChat}
                    className="h-9 rounded-full bg-[#B45309] px-4 text-xs font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                  >
                    Message GEA Operations
                  </Button>
                </div>
              ) : (
                universityThreads.map((t) => (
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
                        ? "bg-[#FEF3C7]/70"
                        : "hover:bg-[#F9FAFB]"
                    )}
                  >
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {t.recipient}
                    </p>
                    <p className="text-xs text-[#475569] truncate">
                      {t.subject}
                    </p>
                  </button>
                ))
              )}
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
                <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F9FAFB]">
                  {activeThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn(
                        "max-w-lg rounded-xl border px-4 py-3 text-sm",
                        m.senderRole === "university"
                          ? "ml-auto border-[#B45309] bg-[#B45309] text-white"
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
                    placeholder="Write a message to GEA Operations..."
                    className="h-10 rounded-xl text-sm"
                  />
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-[#B45309] px-4 text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
                  >
                    <Send className="mr-1.5 size-4" />
                    Send
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-sm text-[#475569]">
                <p>Select a conversation or start a new message with GEA Operations.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E5E7EB] bg-white lg:col-span-7 overflow-hidden">
            <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5">
              <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <Mail className="size-4 text-[#B45309]" />
                University Email History ({universityMails.length})
              </h2>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {universityMails.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#475569]">
                  No email updates exchanged with GEA Operations yet.
                </div>
              ) : (
                universityMails.map((m) => (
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
                      {m.fromRole} → GEA Operations · {m.sentAt}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <form
            onSubmit={handleSendEmail}
            className="rounded-xl border border-[#E5E7EB] bg-white p-5 lg:col-span-5 space-y-4 self-start"
          >
            <h3 className="text-base font-semibold text-[#0F172A]">
              Email GEA Operations
            </h3>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                Related Application (Optional)
              </label>
              <select
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">General Admissions Inquiry</option>
                {visibleApplications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appRef} — {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                Subject
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Request updated transcript verification"
                required
                className="h-10 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                Message
              </label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write clear instructions for GEA Operations..."
                rows={4}
                required
                className="rounded-xl text-sm"
              />
            </div>

            <Button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#B45309] text-sm font-semibold text-white hover:bg-[#92400E] cursor-pointer"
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
