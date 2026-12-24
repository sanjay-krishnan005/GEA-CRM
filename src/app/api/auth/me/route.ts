import { NextResponse } from "next/server";
import {
  getServerAuthContext,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ mode: "preview", user: null });
  }

  const context = await getServerAuthContext();
  if (!context) {
    return NextResponse.json({ mode: "live", user: null }, { status: 401 });
  }

  return NextResponse.json({ mode: "live", user: context });
}
