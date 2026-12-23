"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Plus,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import type { OperationFollowUpNote } from "@/features/crm-store/crm-types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

function targetBadgeLabel(role: OperationFollowUpNote["targetRole"]) {
  if (role === "Vendor") return "For Partner";
  if (role === "University") return "For University";
  return "Internal Note";
}

export function OperationFollowUpsPortal() {
  const {
    applications,
    partners,
    operationNotes,
    addOperationNote,
    toggleOperationNoteStatus,
    deleteOperationNote,
    sendMailWithCopy,
  } = useCrmStore();

  const submittedApps = useMemo(
    () => applications.filter((a) => a.status !== "Draft"),
    [applications]
  );

  const [statusTab, setStatusTab] = useState<"ALL" | "Open" | "Done">("ALL");
  const [targetFilter, setTargetFilter] = useState<
    "ALL" | "Vendor" | "University" | "Internal"
  >("ALL");
  const [addOpen, setAddOpen] = useState(false);

  const [appId, setAppId] = useState(submittedApps[0]?.id ?? "");
  const [targetRole, setTargetRole] =
    useState<OperationFollowUpNote["targetRole"]>("Vendor");
  const [followUpDate, setFollowUpDate] = useState("2026-12-23");
  const [noteText, setNoteText] = useState("");
  const [sendCopyEmail, setSendCopyEmail] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    return operationNotes.filter((n) => {
      if (statusTab !== "ALL" && n.status !== statusTab) return false;
      if (targetFilter !== "ALL" && n.targetRole !== targetFilter) return false;
      return true;
    });
  }, [operationNotes, statusTab, targetFilter]);

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const targetAppId = appId || submittedApps[0]?.id;
    if (!targetAppId || !noteText.trim()) return;

    const app = submittedApps.find((a) => a.id === targetAppId);
    const created = addOperationNote({
      applicationId: targetAppId,
      targetRole,
      note: noteText,
      followUpDate,
    });

    if (created && sendCopyEmail && targetRole !== "Internal") {
      const partnerEmail =
        partners.find((p) => p.id === app?.partnerId)?.email ??
        partners[0]?.email ??
        "partner@gea-sk.com";
      sendMailWithCopy({
        applicationId: created.applicationId,
        appRef: created.appRef,
        fromRole: "Operation",
        fromEmail: "operations@gea-sk.com",
        toRole: targetRole === "University" ? "University" : "Vendor",
        toEmail:
          targetRole === "University" ? "admissions@kth.se" : partnerEmail,
        subject: `[${created.appRef}] Follow-up (${
          created.targetRole === "Vendor" ? "Partner" : "University"
        })`,
        bodyPreview: created.note,
        ccCentral: true,
      });
    }

    setNoteText("");
    setAddOpen(false);
    setNotice(
      sendCopyEmail && targetRole !== "Internal"
        ? "Note added and reminder email sent."
        : "Note added."
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#111827]">
            Notes &amp; Follow-ups
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Track reminders across student applications, send follow-ups, and close open tasks.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            if (!appId && submittedApps[0]) {
              setAppId(submittedApps[0].id);
            }
            setAddOpen(true);
          }}
          className="h-9 rounded-lg bg-[#0F766E] px-3.5 text-sm font-medium text-white hover:bg-[#115E59] cursor-pointer shrink-0"
        >
          <Plus className="mr-1.5 size-4" />
          Add Note
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Simple Filter Bar */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "ALL", label: `All (${operationNotes.length})` },
              {
                key: "Open",
                label: `Pending (${
                  operationNotes.filter((n) => n.status === "Open").length
                })`,
              },
              {
                key: "Done",
                label: `Completed (${
                  operationNotes.filter((n) => n.status === "Done").length
                })`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusTab(t.key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                statusTab === t.key
                  ? "bg-[#0F766E] text-white"
                  : "border border-[#E5E7EB] bg-white text-[#334155] hover:bg-[#F8FAFC]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter follow-ups by recipient"
          value={targetFilter}
          onChange={(e) =>
            setTargetFilter(
              e.target.value as "ALL" | "Vendor" | "University" | "Internal"
            )
          }
          className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
        >
          <option value="ALL">All Recipients</option>
          <option value="Vendor">Partner Only</option>
          <option value="University">University Only</option>
          <option value="Internal">Internal Notes Only</option>
        </select>
      </div>

      {/* Full-Width Follow-up List */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden">
        <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <ClipboardList className="size-4 text-[#0F766E]" />
            Follow-up Tasks ({filteredNotes.length})
          </h2>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          {filteredNotes.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#475569]">
              No notes match this filter. Click{" "}
              <span className="font-semibold text-[#0F766E]">Add Note</span>{" "}
              to create a follow-up reminder.
            </div>
          ) : (
            filteredNotes.map((n) => (
              <div
                key={n.id}
                className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 hover:bg-[#F8FAFC]"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F766E]">
                      {n.appRef}
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {n.studentName}
                    </span>
                    <span className="rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-xs font-semibold text-[#134E4A]">
                      {targetBadgeLabel(n.targetRole)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        n.status === "Done"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEF3C7] text-[#92400E]"
                      )}
                    >
                      {n.status === "Done" ? "Completed" : "Pending"}
                    </span>
                  </div>
                  <p className="text-sm text-[#1E293B]">{n.note}</p>
                  <p className="text-xs text-[#64748B]">
                    Due Date: {n.followUpDate} · Added by {n.createdBy}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleOperationNoteStatus(n.id)}
                    className={cn(
                      "h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer",
                      n.status === "Done"
                        ? "border-[#E5E7EB] bg-white text-[#334155]"
                        : "border-[#86EFAC] bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]"
                    )}
                  >
                    {n.status === "Done" ? (
                      <>
                        <RotateCcw className="mr-1 size-3.5" />
                        Reopen
                      </>
                    ) : (
                      <>
                        <Check className="mr-1 size-3.5" />
                        Mark Done
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`Delete follow-up for ${n.appRef}`}
                    onClick={() => {
                      deleteOperationNote(n.id);
                      setNotice(`Removed note for ${n.appRef}.`);
                    }}
                    className="h-8 rounded-lg border-[#FCA5A5] px-2.5 text-xs text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Note Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-xl border border-[#E5E7EB] bg-white p-0 overflow-hidden shadow-2xl">
          <div className="border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-4">
            <DialogTitle className="text-base font-bold text-[#0F172A]">
              Add Note or Follow-up
            </DialogTitle>
          </div>

          <form onSubmit={handleAddNote} className="p-6 space-y-4 text-sm">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Student Application *
              </label>
              <select
                aria-label="Student application"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#0F172A]"
                required
              >
                {submittedApps.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appRef} — {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Who is this for?
                </label>
                <select
                  aria-label="Follow-up recipient"
                  value={targetRole}
                  onChange={(e) =>
                    setTargetRole(
                      e.target.value as OperationFollowUpNote["targetRole"]
                    )
                  }
                  className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm"
                >
                  <option value="Vendor">Partner</option>
                  <option value="University">University</option>
                  <option value="Internal">Internal Note (Team only)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Due Date *
                </label>
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Note / Reminder *
              </label>
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write clearly what needs to happen next..."
                rows={3}
                required
              />
            </div>

            {targetRole !== "Internal" && (
              <label className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendCopyEmail}
                  onChange={(e) => setSendCopyEmail(e.target.checked)}
                  className="size-4 accent-[#0F766E]"
                />
                Send reminder email and log in Mail Track
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="h-9 rounded-lg border-[#E5E7EB] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-9 rounded-lg bg-[#0F766E] px-5 font-semibold text-white hover:bg-[#115E59] cursor-pointer"
              >
                <Send className="mr-1.5 size-3.5" />
                Save Note
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
