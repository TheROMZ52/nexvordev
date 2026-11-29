import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { broadcastMessage, esc, sendMail } from "@/lib/mail";
import { listAuthUsers, type AuthListUser } from "@/lib/supabase/admin";
import { ADMIN_COOKIE, isAdminSessionValid } from "@/lib/support/server";
import { unsubscribeUrl } from "@/lib/unsubscribe";

export const runtime = "nodejs";
export const maxDuration = 60;

const PAGE_SIZE = 20;

async function authorized() {
  return isAdminSessionValid((await cookies()).get(ADMIN_COOKIE)?.value);
}

const eligible = (user: AuthListUser) => Boolean(user.email && user.email_confirmed_at && !user.user_metadata?.broadcast_optout);

/** Plain admin text -> safe HTML paragraphs. */
function toHtml(text: string) {
  return text.trim().split(/\n{2,}/).map(block => `<p style="margin:0 0 14px">${esc(block).replace(/\n/g, "<br>")}</p>`).join("");
}

// Number of people who would receive a broadcast.
export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "ابتدا وارد پنل مدیریت شو." }, { status: 401 });
  let count = 0;
  let optedOut = 0;
  for (let page = 1; page <= 200; page++) {
    const { ok, users } = await listAuthUsers(page, 200);
    if (!ok) return NextResponse.json({ error: "دریافت کاربران ممکن نشد." }, { status: 503 });
    for (const user of users) {
      if (user.email && user.email_confirmed_at) { if (user.user_metadata?.broadcast_optout) optedOut++; else count++; }
    }
    if (users.length < 200) break;
  }
  return NextResponse.json({ recipients: count, optedOut });
}

// Sends a test mail or one batch of the broadcast (the panel calls this repeatedly).
export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "ابتدا وارد پنل مدیریت شو." }, { status: 401 });
  try {
    const body = await request.json();
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const text = typeof body.body === "string" ? body.body.trim() : "";
    if (subject.length < 3 || subject.length > 150) return NextResponse.json({ error: "موضوع باید بین ۳ تا ۱۵۰ کاراکتر باشه." }, { status: 400 });
    if (text.length < 10 || text.length > 8000) return NextResponse.json({ error: "متن ایمیل باید بین ۱۰ تا ۸۰۰۰ کاراکتر باشه." }, { status: 400 });
    const label = typeof body.buttonLabel === "string" ? body.buttonLabel.trim().slice(0, 40) : "";
    const href = typeof body.buttonUrl === "string" ? body.buttonUrl.trim() : "";
    if ((label || href) && (!label || !/^https:\/\/\S+$/i.test(href))) return NextResponse.json({ error: "برای دکمه، هم متن و هم آدرس https لازمه." }, { status: 400 });
    const button = label && href ? { label, href } : undefined;
    const html = toHtml(text);

    if (typeof body.testTo === "string" && body.testTo) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.testTo)) return NextResponse.json({ error: "ایمیل آزمایشی معتبر نیست." }, { status: 400 });
      const message = broadcastMessage(`[آزمایشی] ${subject}`, html, "https://nexvordev.ir", button);
      await sendMail({ to: body.testTo, ...message });
      return NextResponse.json({ ok: true, test: true });
    }

    const page = Math.max(1, Math.min(10000, Number(body.page) || 1));
    const { ok, users } = await listAuthUsers(page, PAGE_SIZE);
    if (!ok) return NextResponse.json({ error: "دریافت کاربران ممکن نشد." }, { status: 503 });
    let sent = 0;
    let failed = 0;
    for (const user of users.filter(eligible)) {
      const link = unsubscribeUrl(user.id);
      const message = broadcastMessage(subject, html, link, button);
      try {
        await sendMail({ to: user.email as string, ...message, headers: { "List-Unsubscribe": `<${link}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click", Precedence: "bulk" } });
        sent++;
      } catch { failed++; }
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    return NextResponse.json({ ok: true, sent, failed, nextPage: page + 1, done: users.length < PAGE_SIZE });
  } catch {
    return NextResponse.json({ error: "ارسال ایمیل ناموفق بود." }, { status: 503 });
  }
}
