"use client";

import React, { useState } from "react";
import { CheckCircle2, HelpCircle, LifeBuoy, Mail, Send } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { SuccessBanner } from "@/components/common/state-panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { UserRole } from "@/types/crm";

interface FaqItem {
  question: string;
  answer: string;
}

const ROLE_FAQS: Record<UserRole, FaqItem[]> = {
  master_admin: [
    {
      question: "How do I onboard a new vendor?",
      answer:
        "Go to Vendors and click Add Vendor. Follow the guided steps to enter company details, generate their login, and create the account.",
    },
    {
      question: "How does reviewer privacy work?",
      answer:
        "Vendors never see which reviewer was assigned, and reviewers never see the vendor's name or contact details.",
    },
  ],
  operation: [
    {
      question: "What does Operation verify?",
      answer:
        "Operations verifies student details, IELTS/academic records, and single-entry documents before forwarding to the University.",
    },
  ],
  university: [
    {
      question: "How do I issue a conditional or unconditional offer?",
      answer:
        "Open Application Review, inspect the student dossier and verified documents, and select Issue Conditional Offer or Issue Unconditional Offer.",
    },
  ],
  vendor: [
    {
      question: "How do I submit a new application?",
      answer:
        "Click Create Application in the left menu, choose Student & Marksheets, Company Registration, or Partner Case, fill the details, upload documents, and submit.",
    },
    {
      question: "What happens if an application shows Action Required?",
      answer:
        "Open the application, review the clarification note from the verification team, update the requested information or file, and submit the updated version.",
    },
    {
      question: "Where can I import my University Commission Excel sheet?",
      answer:
        "Open Profile from the left navigation bar to view or edit your bank/SWIFT summary and import .xlsx or .csv commission sheets.",
    },
  ],
  read_master: [
    {
      question: "What can a Read Master access?",
      answer:
        "Read Master has full read-only visibility across all vendors, applications, verification assignments, commission records, and daily reports from a unified explorer.",
    },
    {
      question: "Can Read Master edit records or send notifications?",
      answer:
        "No. Read Master access is strictly view-only so audit oversight remains non-destructive.",
    },
  ],
  c_verification: [
    {
      question: "Why are vendor names and emails hidden?",
      answer:
        "To keep every review fair and independent, vendor identities and contact details are removed before an application reaches your queue.",
    },
    {
      question: "When should I choose Request Clarification instead of Reject?",
      answer:
        "Choose Request Clarification when a document or answer is missing or unclear and can be fixed by the applicant. Choose Reject when mandatory requirements fail.",
    },
  ],
};

export function SupportView({ role }: { role: UserRole }) {
  const faqs = ROLE_FAQS[role];
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sentTicket, setSentTicket] = useState<string | null>(null);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSentTicket(subject.trim());
    setSubject("");
    setMessage("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        description="Quick answers in plain language and direct help from the GEA-SK support team."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="crm-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="size-4 text-[#171717]" />
              <h2 className="text-base font-semibold text-[#171717]">
                Common Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-4"
                >
                  <p className="text-sm font-semibold text-[#171717]">
                    {faq.question}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#555553]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="crm-card flex items-center justify-between rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#E6EEFF] text-[#315FB8]">
                <Mail className="size-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#171717]">
                  Support Desk Hours
                </p>
                <p className="text-xs text-[#777777]">
                  Monday – Friday · 08:00 – 18:00 · support@gea-sk.com
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3E3] px-2.5 py-1 text-[11px] font-medium text-[#237A43]">
              <CheckCircle2 className="size-3" />
              Available
            </span>
          </div>
        </div>

        <div className="crm-card rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <LifeBuoy className="size-4 text-[#171717]" />
            <h2 className="text-base font-semibold text-[#171717]">
              Send a Support Message
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#777777]">
            Need help with an application or login? Send a note to our operations team.
          </p>

          {sentTicket && (
            <div className="mt-4">
              <SuccessBanner
                title="Support message recorded"
                description={`We received "${sentTicket}". Our support desk will reply to your registered work email.`}
              />
            </div>
          )}

          <form onSubmit={handleSend} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="support-subject" className="text-xs font-medium">
                Topic
              </Label>
              <Input
                id="support-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Question about required documents"
                className="h-10 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-message" className="text-xs font-medium">
                How can we help?
              </Label>
              <Textarea
                id="support-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your question in plain words..."
                className="min-h-28 rounded-xl border-[#E8E8E6] bg-[#FAFAFA]"
                required
              />
            </div>

            <Button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#171717] text-xs font-medium text-white hover:bg-[#2B2B2B] cursor-pointer"
            >
              <Send className="mr-1.5 size-3.5" />
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
