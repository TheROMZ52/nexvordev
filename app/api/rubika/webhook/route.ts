import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { handleRubikaText } from "@/lib/rubika/bot";

export const runtime = "nodejs";
export const maxDuration = 30;

const hash = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const secret = process.env.RUBIKA_WEBHOOK_SECRET;
  const given = new URL(request.url).searchParams.get("secret") || "";
  if (!secret || !timingSafeEqual(hash(given), hash(secret))) return NextResponse.json({ ok: false }, { status: 401 });
  const update = (await request.json().catch(() => null))?.update;
  const message = update?.new_message;
  if (update?.type === "NewMessage" && update.chat_id && message?.text && message.sender_type !== "Bot") {
    await handleRubikaText(String(update.chat_id), String(message.text)).catch(error => console.error("[rubika]", error instanceof Error ? error.message : error));
  }
  return NextResponse.json({ ok: true });
}
