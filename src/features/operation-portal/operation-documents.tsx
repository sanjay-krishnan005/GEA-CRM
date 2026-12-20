"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { useCrmStore } from "@/features/crm-store/crm-store";
import { CrmDocumentPreviewButton } from "@/components/common/crm-document-preview";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

export function OperationDocumentsPortal() {
  const { applications, updateDocumentVerification } = useCrmStore();
  const [notice, setNotice] = useState<string | null>(null);

  const flatDocs = applications.flatMap((app) =>
    app.documents.map((doc) => ({ app, doc }))
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#CBD5E1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
        <h1 className="text-xl font-bold text-[#0F172A]">
          Document Verification
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Preview single-entry documents inside the CRM or Google Drive, verify authenticity, and unlock University visibility without copying files.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#14532D]">
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="border-b border-[#CBD5E1] bg-[#F1F5F9] px-5 py-3.5">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            <ShieldCheck className="size-4 text-[#2563EB]" />
            Uploaded Documents ({flatDocs.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-xs font-semibold text-[#1E293B]">
                <th className="px-4 py-3.5">Application &amp; Student</th>
                <th className="px-4 py-3.5">Document &amp; File</th>
                <th className="px-4 py-3.5">Preview</th>
                <th className="px-4 py-3.5">Verification</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {flatDocs.map(({ app, doc }) => (
                <tr key={doc.id} className="hover:bg-[#EFF6FF]/40">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-bold text-[#1D4ED8]">
                      {app.appRef}
                    </p>
                    <p className="font-semibold text-[#0F172A]">
                      {app.firstName} {app.lastName}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {app.universityName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0F172A]">{doc.label}</p>
                    <p className="text-xs text-[#475569]">
                      {doc.fileName} · {doc.sizeLabel}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <CrmDocumentPreviewButton
                        doc={doc}
                        studentName={`${app.firstName} ${app.lastName}`}
                        appRef={app.appRef}
                        driveFolderUrl={app.referenceLink}
                      />
                      <a
                        href={app.referenceLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9]"
                      >
                        Drive
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={cn(
                          "inline-block w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          doc.verifiedByOps
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#FEF3C7] text-[#92400E]"
                        )}
                      >
                        {doc.verifiedByOps ? "Verified by Ops" : "Pending Check"}
                      </span>
                      {doc.sharedWithUniversity && (
                        <span className="inline-block w-fit rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
                          Shared with University
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-1.5">
                    {!doc.verifiedByOps && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          updateDocumentVerification(app.id, doc.id, {
                            verifiedByOps: true,
                          });
                          setNotice(`Marked "${doc.fileName}" as Verified.`);
                        }}
                        className="h-8 rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-[#15803D] cursor-pointer"
                      >
                        Verify
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const next = !doc.sharedWithUniversity;
                        updateDocumentVerification(app.id, doc.id, {
                          verifiedByOps: true,
                          sharedWithUniversity: next,
                        });
                        setNotice(
                          next
                            ? `Unlocked "${doc.fileName}" for University Portal viewing.`
                            : `Paused University access for "${doc.fileName}".`
                        );
                      }}
                      className="h-8 rounded-lg border-[#93C5FD] bg-[#EFF6FF] px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] cursor-pointer"
                    >
                      {doc.sharedWithUniversity
                        ? "Hide from Uni"
                        : "Share to Uni"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
