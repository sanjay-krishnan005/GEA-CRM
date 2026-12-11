"use client";

import React from "react";
import { Download, FileText, Lock } from "lucide-react";
import { NeutralToneBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/utils/format";

export interface PreviewableDocument {
  label: string;
  fileName: string;
  version: number;
  fileSizeLabel: string;
  uploadedAt?: string;
  previewSummary: string;
  isAnonymized?: boolean;
}

export function DocumentViewerDialog({
  doc,
  open,
  onOpenChange,
}: {
  doc: PreviewableDocument | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!doc) return null;

  function handleDownloadPreview() {
    if (!doc) return;
    const content = [
      `GEA-SK CRM Document Preview`,
      `Title: ${doc.label}`,
      `File: ${doc.fileName}`,
      `Version: v${doc.version}`,
      `Size: ${doc.fileSizeLabel}`,
      ``,
      `Contents Summary:`,
      doc.previewSummary,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${doc.fileName.replace(/\.[^.]+$/, "")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl bg-white p-6">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <NeutralToneBadge label={`v${doc.version}`} tone="neutral" />
            {doc.isAnonymized && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EEFF] px-2.5 py-0.5 text-[11px] font-medium text-[#315FB8]">
                <Lock className="size-3" />
                Anonymized Copy
              </span>
            )}
          </div>
          <DialogTitle className="text-base font-semibold text-[#171717]">
            {doc.label}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs text-[#777777] break-all">
            {doc.fileName} · {doc.fileSizeLabel}
            {doc.uploadedAt ? ` · ${formatDateTime(doc.uploadedAt)}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-[#E8E8E6] bg-[#FAFAF8] p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#171717]">
            <FileText className="size-4 text-[#315FB8]" />
            Document Preview
          </div>
          <p className="text-xs leading-relaxed text-[#555553]">
            {doc.previewSummary}
          </p>
          <div className="rounded-lg border border-dashed border-[#DFDFDC] bg-white p-4 text-center text-[11px] text-[#777777]">
            Full PDF / image stream renders here once file storage is connected.
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadPreview}
            className="h-9 rounded-xl border-[#E8E8E6] bg-white text-xs cursor-pointer"
          >
            <Download className="mr-1.5 size-3.5" />
            Download Copy
          </Button>
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-9 rounded-xl bg-[#171717] text-xs font-medium text-white cursor-pointer"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
