"use client";

import { isSupabaseConfigured } from "@/lib/supabase/client";

export interface UploadedFilePayload {
  ok: boolean;
  error?: string;
  fileName: string;
  sizeLabel: string;
  previewUrl: string;
  storageKey?: string;
  sha256Hash?: string;
  driveFileId?: string | null;
  driveWebUrl?: string | null;
}

export async function uploadCrmFile(
  file: File,
  bucket: "application-docs" | "invoices" | "offer-letters" | "partner-assets" = "application-docs",
  appRef?: string
): Promise<UploadedFilePayload> {
  const previewUrl = URL.createObjectURL(file);
  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(12, Math.round(file.size / 1024))} KB`;

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      fileName: file.name,
      sizeLabel,
      previewUrl,
    };
  }

  try {
    const body = new FormData();
    body.append("file", file);
    body.append("bucket", bucket);
    if (appRef) body.append("appRef", appRef);

    const res = await fetch("/api/documents/upload", {
      method: "POST",
      body,
    });

    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        error:
          res.status === 401
            ? "Session expired. Please sign in again before uploading."
            : errJson?.error || `Upload failed (${res.status})`,
        fileName: file.name,
        sizeLabel,
        previewUrl,
      };
    }

    const data = (await res.json()) as {
      storageKey?: string;
      sha256Hash?: string;
      sizeLabel?: string;
      driveFileId?: string | null;
      driveWebUrl?: string | null;
    };

    return {
      ok: true,
      fileName: file.name,
      sizeLabel: data.sizeLabel || sizeLabel,
      previewUrl,
      storageKey: data.storageKey,
      sha256Hash: data.sha256Hash,
      driveFileId: data.driveFileId ?? null,
      driveWebUrl: data.driveWebUrl ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error while uploading",
      fileName: file.name,
      sizeLabel,
      previewUrl,
    };
  }
}
