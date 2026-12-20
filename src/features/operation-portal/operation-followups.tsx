"use client";

import React, { useState } from "react";
import { CheckCircle2, ClipboardList, Plus, Send } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { OperationFollowUpNote } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

export function OperationFollowUpsPortal() {
  const {
    applications,
    operationNotes,
    addOperationNote,
    toggleOperationNoteStatus,
    sendMailWithCopy,
  } = useCrmStore();

  const [appId, setAppId] = useState(applications[0]?.id ?? "");
  const [targetRole, setTargetRole] =
    useState<OperationFollowUpNote["targetRole"]>("Vendor");
  const [followUpDate, setFollowUpDate] = useState("2026-12-22");
  const [noteText, setNoteText] = useState("");
  const [sendCopyEmail, setSendCopyEmail] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const targetAppId = appId || applications[0]?.id;
    if (!targetAppId || !noteText.trim()) return;

    const created = addOperationNote({
      applicationId: targetAppId,
      targetRole,
      note: noteText,
      followUpDate,
    });

    if (created && sendCopyEmail) {
      sendMailWithCopy({
        applicationId: created.applicationId,
        appRef: created.appRef,
        fromRole: "Operation",
        fromEmail: "operations@gea-sk.com",
        toRole:
          targetRole === "University"
            ? "University"
            : "Central (Super Admin & Operation)",
        toEmail:
          targetRole === "University"
            ? "admissions@partner-university.edu"
            : "infofewwel@gmail.com",
        subject: `[${created.appRef}] Operations Follow-up (${created.targetRole})`,
        bodyPreview: created.note,
        ccCentral: true,
      });
    }

    setNoteText("");
    setNotice(
      sendCopyEmail
        ? "Follow-up note added and tracked email sent with Central Auto-CC."
        : "Follow-up note added."
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Notes and Follow-up
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Track coordination tasks with Vendors and Universities and send tracked follow-up emails.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-7 overflow-hidden">
          <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
            <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <ClipboardList className="size-4 text-[#2563EB]" />
              Follow-up Tracker ({operationNotes.length})
            </h2>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {operationNotes.map((n) => (
              <div
                key={n.id}
                className="flex flex-wrap items-start justify-between gap-3 px-5 py-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {n.appRef}
                    </span>
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {n.studentName}
                    </span>
                    <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[11px] font-semibold text-[#4C1D95]">
                      {n.targetRole}
                    </span>
                  </div>
                  <p className="text-xs text-[#1E293B]">{n.note}</p>
                  <p className="text-[11px] text-[#475569]">
                    Due: {n.followUpDate} · Logged by {n.createdBy}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => toggleOperationNoteStatus(n.id)}
                  className={cn(
                    "h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer shrink-0",
                    n.status === "Done"
                      ? "border-[#86EFAC] bg-[#DCFCE7] text-[#166534]"
                      : "border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]"
                  )}
                >
                  {n.status === "Done" ? "Completed" : "Mark Done"}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleAddNote}
          className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)] lg:col-span-5 space-y-4 text-xs self-start"
        >
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
            <Plus className="size-4 text-[#2563EB]" />
            Add Note / Follow-up
          </h3>

          <div className="space-y-1">
            <label className="block font-semibold text-[#1E293B]">
              Student Application
            </label>
            <select
              aria-label="Student application"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-3 text-xs text-[#0F172A]"
            >
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.appRef} — {a.firstName} {a.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Target
              </label>
              <select
                aria-label="Target role"
                value={targetRole}
                onChange={(e) =>
                  setTargetRole(
                    e.target.value as OperationFollowUpNote["targetRole"]
                  )
                }
                className="h-9 w-full rounded-lg border border-[#94A3B8] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A]"
              >
                <option value="Vendor">Vendor</option>
                <option value="University">University</option>
                <option value="Internal">Internal Ops</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-[#1E293B]">
                Follow-up Date
              </label>
              <Input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-semibold text-[#1E293B]">Note *</label>
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write verification note or follow-up reminder..."
              rows={3}
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={sendCopyEmail}
              onChange={(e) => setSendCopyEmail(e.target.checked)}
              className="size-4 rounded border-[#94A3B8]"
            />
            Send tracked email &amp; auto-CC Master Mail Track
          </label>

          <Button
            type="submit"
            className="h-9 w-full rounded-lg bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Send className="mr-1.5 size-3.5" />
            Save Note
          </Button>
        </form>
      </div>
    </div>
  );
}
