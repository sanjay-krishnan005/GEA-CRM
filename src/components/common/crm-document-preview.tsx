"use client";

import React, { useState } from "react";
import { ExternalLink, Eye, FileText, FolderOpen } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import type { SingleEntryDocument } from "@/features/crm-store/crm-types";
import {
  CONSOLE_THEMES,
  type ConsoleRoleKey,
} from "@/components/layout/workspace-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "cn";

export function CrmDocumentPreviewButton({
  doc,
  studentName,
  appRef,
  driveFolderUrl,
}: {
  doc: SingleEntryDocument;
  studentName: string;
  appRef: string;
  driveFolderUrl: string;
}) {
  const [open, setOpen] = useState(false);
  const { activeRole } = useRoleContext();
  const roleKey: ConsoleRoleKey =
    activeRole === "master_admin" || activeRole === "read_master"
      ? "master_admin"
      : activeRole === "operation" || activeRole === "c_verification"
        ? "operation"
        : activeRole === "university"
          ? "university"
          : "vendor";
  const theme = CONSOLE_THEMES[roleKey];
  const isImage = /\.(png|jpe?g|webp|gif)$/i.test(doc.fileName);
  const isPdf = /\.pdf$/i.test(doc.fileName);

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setOpen(true)}
        className={cn(
          "h-8 rounded-lg border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#1E293B] cursor-pointer hover:bg-[#F8FAFC]",
          theme.accentText
        )}
      >
        <Eye className="mr-1.5 size-3.5" />
        View in CRM
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl rounded-2xl bg-white p-0 overflow-hidden border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 pr-12">
            <div className="min-w-0">
              <DialogTitle className="text-sm font-semibold text-[#0F172A] truncate">
                {doc.label}
              </DialogTitle>
              <p className="text-xs text-[#64748B] truncate">
                {studentName} · {appRef} · {doc.fileName} ({doc.sizeLabel})
              </p>
            </div>
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold hover:opacity-90",
                theme.softBg,
                theme.softBorder,
                theme.softText
              )}
            >
              <FolderOpen className="size-3.5" />
              Open in Google Drive
              <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="p-5 bg-[#F1F5F9]">
            {doc.previewUrl && isImage ? (
              <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-xl border border-[#E2E8F0] bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={doc.previewUrl}
                  alt={doc.label}
                  className="max-h-[58vh] w-auto rounded-lg object-contain"
                />
              </div>
            ) : doc.previewUrl && isPdf ? (
              <iframe
                title={doc.fileName}
                src={doc.previewUrl}
                className="h-[62vh] w-full rounded-xl border border-[#E2E8F0] bg-white"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-6 py-14 text-center">
                <div
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl",
                    theme.softBg,
                    theme.accentText
                  )}
                >
                  <FileText className="size-7" />
                </div>
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {doc.fileName}
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Uploaded once by Vendor ({doc.sizeLabel}). Once connected to cloud storage, the full PDF/image renders directly in this viewer and opens in Google Drive.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-medium text-[#166534]">
                    {doc.verifiedByOps ? "Verified by Operations" : "Ready for Review"}
                  </span>
                  <a
                    href={driveFolderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white",
                      theme.accentBg,
                      theme.accentHover
                    )}
                  >
                    View in Google Drive
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
