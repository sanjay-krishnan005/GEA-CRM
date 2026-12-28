import { NextResponse } from "next/server";
import {
  createSupabaseAdminClient,
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Signed URLs require live Supabase configuration" },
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
      { error: "SUPABASE_SERVICE_ROLE_KEY is required" },
      { status: 500 }
    );
  }

  const { id } = await context.params;
  const searchParams = new URL(request.url).searchParams;
  const kind = searchParams.get("kind") || "doc";
  const shouldRedirect = searchParams.get("redirect") === "1";

  let bucket = "application-docs";
  let storageKey = "";

  if (kind === "invoice") {
    if (ctx.role === "university") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { data: inv } = await admin
      .from("student_invoices")
      .select("id, partner_id, invoice_pdf_storage_key")
      .eq("id", id)
      .single();

    if (!inv || !inv.invoice_pdf_storage_key) {
      return NextResponse.json({ error: "Invoice PDF not found" }, { status: 404 });
    }
    if (ctx.role === "vendor" && inv.partner_id !== ctx.partnerId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    bucket = "invoices";
    storageKey = inv.invoice_pdf_storage_key;
  } else if (kind === "offer") {
    const { data: app } = await admin
      .from("applications")
      .select("id, partner_id, university_id, offer_letter_storage_key")
      .eq("id", id)
      .single();
    if (!app || !app.offer_letter_storage_key) {
      return NextResponse.json({ error: "Offer letter not found" }, { status: 404 });
    }
    if (ctx.role === "vendor" && app.partner_id !== ctx.partnerId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (ctx.role === "university" && app.university_id !== ctx.universityId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    bucket = "offer-letters";
    storageKey = app.offer_letter_storage_key;
  } else {
    const { data: doc } = await admin
      .from("application_documents")
      .select(
        "id, storage_key, shared_with_university, application_id, applications(partner_id, university_id, status)"
      )
      .eq("id", id)
      .single();

    if (!doc || !doc.storage_key) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const appInfo = (Array.isArray(doc.applications)
      ? doc.applications[0]
      : doc.applications) as
      | { partner_id: string; university_id: string; status: string }
      | null;

    if (ctx.role === "vendor" && appInfo?.partner_id !== ctx.partnerId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (ctx.role === "university") {
      if (
        !doc.shared_with_university ||
        appInfo?.university_id !== ctx.universityId ||
        ["Draft", "Pending Verification", "Resubmit Requested"].includes(
          appInfo?.status ?? ""
        )
      ) {
        return NextResponse.json(
          { error: "Document is not shared with University" },
          { status: 403 }
        );
      }
    }
    storageKey = doc.storage_key;
  }

  if (!storageKey || storageKey.startsWith("vault/")) {
    return NextResponse.json(
      { error: "File binary is not uploaded to cloud storage yet." },
      { status: 404 }
    );
  }

  const { data: signed, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(storageKey, 120);

  if (error || !signed?.signedUrl) {
    return NextResponse.json(
      { error: error?.message || "Unable to create signed URL" },
      { status: 500 }
    );
  }

  if (shouldRedirect) {
    return NextResponse.redirect(signed.signedUrl);
  }

  return NextResponse.json({ url: signed.signedUrl });
}
