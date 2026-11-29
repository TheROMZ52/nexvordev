import { NextResponse } from "next/server";
import { getAuthUser, updateAuthUser } from "@/lib/supabase/admin";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";

export const runtime = "nodejs";

const page = (title: string, text: string) => new NextResponse(
  `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#080d22;font-family:Tahoma,Arial,sans-serif;color:#eaf2ff"><main style="max-width:420px;margin:20px;padding:32px;border:1px solid #27325f;border-radius:20px;background:#0d1535;text-align:center;line-height:2"><h1 style="margin:0 0 8px;font-size:22px">${title}</h1><p style="margin:0;color:#aebbe0">${text}</p><p style="margin:22px 0 0"><a href="https://nexvordev.ir" style="color:#7ae3ff">بازگشت به NexvorDEV</a></p></main></body></html>`,
  { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
);

async function unsubscribe(userId: string, token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !verifyUnsubscribeToken(userId, token)) return false;
  const user = await getAuthUser(userId);
  if (!user.ok) return false;
  const metadata = ((user.data as { user_metadata?: Record<string, unknown> }).user_metadata) || {};
  const updated = await updateAuthUser(userId, { user_metadata: { ...metadata, broadcast_optout: true } });
  return updated.ok;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    if (await unsubscribe(url.searchParams.get("u") || "", url.searchParams.get("t") || "")) {
      return page("دیگه ایمیل اطلاع‌رسانی نمی‌گیری", "این آدرس از فهرست ایمیل‌های همگانی خارج شد. ایمیل‌های مربوط به حساب (تأیید ایمیل، ریست رمز و پاسخ تیکت) همچنان ارسال می‌شن.");
    }
  } catch {}
  return page("لینک معتبر نیست", "این لینک منقضی شده یا درست نیست.");
}

// One-click unsubscribe (RFC 8058) used by mail apps.
export async function POST(request: Request) {
  const url = new URL(request.url);
  try {
    const ok = await unsubscribe(url.searchParams.get("u") || "", url.searchParams.get("t") || "");
    return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
