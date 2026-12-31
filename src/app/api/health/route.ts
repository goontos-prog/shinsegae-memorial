import { NextResponse } from "next/server";
import { readStore } from "@/lib/serverStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = readStore();
  return NextResponse.json({
    ok: true,
    service: "shinsegae-memorial",
    memorialHalls: store.memorialHalls.length,
    notices: store.notices.length,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length >= 15
    ),
    timestamp: new Date().toISOString(),
  });
}
