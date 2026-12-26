import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { rubikaCall } from "@/lib/rubika/api";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

const hash = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const secret = process.env.RUBIKA_WEBHOOK_SECRET;
  if (!secret || !timingSafeEqual(hash(request.headers.get("authorization") || ""), hash(`Bearer ${secret}`))) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    await rubikaCall("updateBotEndpoints", { url: `${siteUrl}/api/rubika/webhook?secret=${encodeURIComponent(secret)}`, type: "ReceiveUpdate" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "ثبت وب‌هوک انجام نشد." }, { status: 502 });
  }
}
