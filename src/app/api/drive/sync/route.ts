import { NextResponse } from "next/server";
import { syncDocumentToGoogleDrive } from "@/lib/drive/google-drive";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ synced: false, mode: "preview" });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || !["master_admin", "operation"].includes(ctx.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY required" },
      { status: 500 }
    );
  }

  const { documentId } = (await request.json()) as { documentId?: string };
  if (!documentId) {
    return NextResponse.json({ error: "documentId required" }, { status: 400 });
  }

  const { data: doc } = await admin
    .from("application_documents")
    .select("id, file_name, mime_type, storage_key, applications(id, app_ref)")
    .eq("id", documentId)
    .single();

  if (!doc || !doc.storage_key) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const appRow = (Array.isArray(doc.applications)
    ? doc.applications[0]
    : doc.applications) as { id: string; app_ref: string } | null;

  const { data: fileBlob, error: dlErr } = await admin.storage
    .from("application-docs")
    .download(doc.storage_key);

  if (dlErr || !fileBlob) {
    return NextResponse.json(
      { error: dlErr?.message || "Failed to download from storage" },
      { status: 500 }
    );
  }

  const buffer = Buffer.from(await fileBlob.arrayBuffer());
  const result = await syncDocumentToGoogleDrive({
    appRef: appRow?.app_ref ?? doc.id,
    fileName: doc.file_name,
    mimeType: doc.mime_type || "application/octet-stream",
    buffer,
  });

  if (result.synced) {
    await admin
      .from("application_documents")
      .update({
        drive_file_id: result.fileId ?? null,
        drive_web_url: result.webViewLink ?? null,
      })
      .eq("id", doc.id);

    if (appRow?.id && result.folderUrl) {
      await admin
        .from("applications")
        .update({ reference_link: result.folderUrl })
        .eq("id", appRow.id);
    }
  }

  return NextResponse.json(result);
}
