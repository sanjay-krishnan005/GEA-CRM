import { NextResponse } from "next/server";
import {
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export interface PassportOcrFields {
  firstName?: string;
  lastName?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | "Other";
  nationality?: string;
  permanentAddress?: string;
}

function normalizeGender(val?: unknown): PassportOcrFields["gender"] | undefined {
  if (typeof val !== "string") return undefined;
  const low = val.trim().toLowerCase();
  if (low === "m" || low === "male") return "Male";
  if (low === "f" || low === "female") return "Female";
  if (low) return "Other";
  return undefined;
}

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      extracted: false,
      fields: {},
      message:
        "Passport attached to Passport Copy. Automatic AI extraction requires Live Mode + GEMINI_API_KEY.",
    });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey || geminiKey.includes("your-")) {
    return NextResponse.json({
      ok: true,
      extracted: false,
      fields: {},
      message:
        "Passport uploaded to Passport Copy. Configure GEMINI_API_KEY in .env.local for automatic OCR, or enter student details manually below.",
    });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Passport file exceeds 15 MB limit." },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
                {
                  text: [
                    "Extract student passport details from this document as JSON only.",
                    "Return an object with keys: firstName, lastName, passportNumber, dateOfBirth (YYYY-MM-DD), gender (Male | Female | Other), nationality, permanentAddress.",
                    "Leave any unreadable or absent field as an empty string. Do not invent values.",
                  ].join(" "),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json({
        ok: true,
        extracted: false,
        fields: {},
        message:
          "Passport uploaded to Passport Copy. Automatic OCR was unavailable — please enter student details manually.",
      });
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(rawText) as Record<string, unknown>;

    const str = (k: string) =>
      typeof parsed[k] === "string" && parsed[k].trim() ? parsed[k].trim() : undefined;

    const fields: PassportOcrFields = {
      firstName: str("firstName"),
      lastName: str("lastName"),
      passportNumber: str("passportNumber"),
      dateOfBirth: str("dateOfBirth"),
      gender: normalizeGender(parsed.gender),
      nationality: str("nationality"),
      permanentAddress: str("permanentAddress"),
    };

    const hasAnyField = Object.values(fields).some(Boolean);
    return NextResponse.json({
      ok: true,
      extracted: hasAnyField,
      fields,
      message: hasAnyField
        ? `Extracted available passport details from ${file.name} and uploaded to Passport Copy.`
        : `Passport uploaded to Passport Copy, but text fields could not be read automatically. Please verify manually.`,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      extracted: false,
      fields: {},
      message:
        "Passport uploaded to Passport Copy. Automatic OCR failed — please enter student details manually.",
    });
  }
}
