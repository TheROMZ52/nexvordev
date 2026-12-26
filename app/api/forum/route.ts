import { NextResponse } from "next/server";
import { clientKey, HOURS, limited, MINUTES } from "@/lib/rate-limit";
import { supportDb } from "@/lib/support/server";

export const runtime = "nodejs";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || data.website) return fail("درخواست نامعتبر است.");
  const text = (key: string) => String(data[key] ?? "").trim();
  const author = text("author"), title = text("title"), body = text("body"), topicId = text("topicId");
  if (author.length < 2 || author.length > 40) return fail("اسم باید ۲ تا ۴۰ حرف باشد.");
  if (/nexvor|ادمین|مدیر|پشتیبان|admin/i.test(author)) return fail("این اسم رزرو شده است.");
  if (body.length < 2 || body.length > 4000) return fail("متن باید ۲ تا ۴۰۰۰ حرف باشد.");
  if ((`${title} ${body}`.match(/https?:\/\/|www\.|t\.me\//gi)?.length ?? 0) > 2) return fail("لینک‌ها بیش از حد است.");
  if (!topicId && (title.length < 4 || title.length > 120)) return fail("عنوان باید ۴ تا ۱۲۰ حرف باشد.");
  const ip = clientKey(request);
  if (await limited(`forum:burst:${ip}`, 3, MINUTES) || await limited(`forum:hour:${ip}`, 20, HOURS)) return fail("کمی صبر کن و دوباره بفرست.", 429);
  try {
    if (topicId) {
      if (!/^[0-9a-f-]{36}$/.test(topicId)) return fail("تاپیک پیدا نشد.", 404);
      const [topic] = await supportDb(`nexvor_forum_topics?id=eq.${topicId}&select=locked`) as { locked: boolean }[];
      if (!topic) return fail("تاپیک پیدا نشد.", 404);
      if (topic.locked) return fail("این تاپیک قفل شده است.", 403);
      await supportDb("nexvor_forum_replies", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ topic_id: topicId, author, body }) });
      return NextResponse.json({ ok: true, id: topicId });
    }
    const [row] = await supportDb("nexvor_forum_topics", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ author, title, body }) }) as { id: string }[];
    return NextResponse.json({ ok: true, id: row.id });
  } catch { return fail("ارسال نشد؛ دوباره تلاش کن.", 503); }
}
