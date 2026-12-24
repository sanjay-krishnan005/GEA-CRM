import crypto from "crypto";
import { NextResponse } from "next/server";
import { syncDocumentToGoogleDrive } from "@/lib/drive/google-drive";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Preview mode active: Supabase storage not configured" },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing" },
      { status: 500 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  const bucket = String(formData.get("bucket") || "application-docs");
  if (!["application-docs", "invoices", "offer-letters", "partner-assets"].includes(bucket)) {
    return NextResponse.json({ error: "Invalid bucket" }, { status: 400 });
  }

  const folderPrefix = String(
    formData.get("appRef") || ctx.partnerId || ctx.userId
  ).replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageKey = `${folderPrefix}/${Date.now()}-${safeName}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const sha256Hash = `sha256:${crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex")}`;

  let { error: uploadErr } = await admin.storage
    .from(bucket)
    .upload(storageKey, buffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (
    uploadErr &&
    uploadErr.message.toLowerCase().includes("bucket") &&
    uploadErr.message.toLowerCase().includes("not found")
  ) {
    await admin.storage
      .createBucket(bucket, { public: false })
      .catch(() => null);
    const retry = await admin.storage
      .from(bucket)
      .upload(storageKey, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });
    uploadErr = retry.error;
  }

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const sizeLabel =
    file.size >= 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(12, Math.round(file.size / 1024))} KB`;

  let driveResult = { synced: false } as Awaited<
    ReturnType<typeof syncDocumentToGoogleDrive>
  >;
  if (bucket === "application-docs") {
    driveResult = await syncDocumentToGoogleDrive({
      appRef: folderPrefix,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      buffer,
    });
  }

  return NextResponse.json({
    bucket,
    storageKey,
    sha256Hash,
    fileName: file.name,
    sizeLabel,
    mimeType: file.type || "application/octet-stream",
    driveFileId: driveResult.fileId ?? null,
    driveWebUrl: driveResult.webViewLink ?? null,
    driveFolderUrl: driveResult.folderUrl ?? null,
  });
}
