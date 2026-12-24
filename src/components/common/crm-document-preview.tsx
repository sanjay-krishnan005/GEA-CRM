"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Eye, FileText, FolderOpen, Loader2 } from "lucide-react";
import { useRoleContext } from "@/features/authentication/role-context";
import type { SingleEntryDocument } from "@/features/crm-store/crm-types";
import { isSupabaseConfigured } from "@/lib/supabase/client";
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
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loadingUrl, setLoadingUrl] = useState(false);
  const { activeRole } = useRoleContext();

  const roleKey: ConsoleRoleKey =
    activeRole === "master_admin"
      ? "master_admin"
      : activeRole === "operation"
        ? "operation"
        : activeRole === "university"
          ? "university"
          : "vendor";
  const theme = CONSOLE_THEMES[roleKey];
  const isImage = /\.(png|jpe?g|webp|gif)$/i.test(doc.fileName);
  const isPdf = /\.pdf$/i.test(doc.fileName);

  useEffect(() => {
    if (!open || doc.previewUrl || !isSupabaseConfigured() || !doc.storageKey) {
      return;
    }

    let cancelled = false;
    const loadUrl = async () => {
      setLoadingUrl(true);
      try {
        const res = await fetch(`/api/documents/${doc.id}/signed-url`);
        if (res.ok) {
          const json = (await res.json()) as { url?: string };
          if (!cancelled && json.url) setSignedUrl(json.url);
        }
      } finally {
        if (!cancelled) setLoadingUrl(false);
      }
    };
    void loadUrl();
    return () => {
      cancelled = true;
    };
  }, [open, doc.id, doc.previewUrl, doc.storageKey]);

  const resolvedUrl = doc.previewUrl || signedUrl;

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setOpen(true)}
        className={cn(
          "h-8 rounded-lg border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#1E293B] cursor-pointer hover:bg-[#F8FAFC]",
          theme.accentText
        )}
      >
        <Eye className="mr-1.5 size-3.5" />
        View in CRM
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl rounded-xl bg-white p-0 overflow-hidden border-[#E5E7EB]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F9FAFB] px-5 py-3.5 pr-12">
            <div className="min-w-0">
              <DialogTitle className="text-sm font-semibold text-[#111827] truncate">
                {doc.label}
              </DialogTitle>
              <p className="text-xs text-[#6B7280] truncate">
                {studentName} · {appRef} · {doc.fileName} ({doc.sizeLabel})
              </p>
            </div>
            {driveFolderUrl && (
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
            )}
          </div>

          <div className="p-5 bg-[#F8FAFC]">
            {loadingUrl ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white py-16 text-xs text-[#6B7280]">
                <Loader2 className="size-6 animate-spin text-[#6B7280]" />
                Generating secure preview link...
              </div>
            ) : resolvedUrl && isImage ? (
              <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-xl border border-[#E5E7EB] bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedUrl}
                  alt={doc.label}
                  className="max-h-[58vh] w-auto rounded-lg object-contain"
                />
              </div>
            ) : resolvedUrl && isPdf ? (
              <iframe
                title={doc.fileName}
                src={resolvedUrl}
                className="h-[62vh] w-full rounded-xl border border-[#E5E7EB] bg-white"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E7EB] bg-white px-6 py-14 text-center">
                <div
                  className={cn(
                    "flex size-14 items-center justify-center rounded-xl",
                    theme.softBg,
                    theme.accentText
                  )}
                >
                  <FileText className="size-7" />
                </div>
                <div className="space-y-1 max-w-md">
                  <p className="text-sm font-semibold text-[#111827]">
                    {doc.fileName}
                  </p>
                  <p className="text-xs text-[#4B5563] leading-relaxed">
                    Uploaded once ({doc.sizeLabel}). Once connected to cloud storage, the full PDF/image renders directly in this viewer and opens in Google Drive.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span className="rounded-md bg-[#E6F4EA] px-3 py-1 text-xs font-medium text-[#137333]">
                    {doc.verifiedByOps ? "Verified by Operations" : "Ready for Review"}
                  </span>
                  {driveFolderUrl && (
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
                  )}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
