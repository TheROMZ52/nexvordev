import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isAdminSessionValid, supportDb } from "@/lib/support/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const authorized = async () => isAdminSessionValid((await cookies()).get(ADMIN_COOKIE)?.value);
const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const isId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f-]{36}$/.test(value);

export async function GET() {
  if (!(await authorized())) return fail("دسترسی نداری.", 401);
  try { return NextResponse.json({ ok: true, posts: await supportDb("nexvor_posts?order=created_at.desc&limit=200") }); }
  catch { return fail("خواندن مقاله‌ها انجام نشد.", 503); }
}

export async function POST(request: Request) {
  if (!(await authorized())) return fail("دسترسی نداری.", 401);
  const data = await request.json().catch(() => null);
  const field = (key: string, max: number) => String(data?.[key] ?? "").trim().slice(0, max);
  const post = { slug: field("slug", 80).toLowerCase(), title: field("title", 160), summary: field("summary", 300), body: field("body", 30000), published: data?.published === true };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug)) return fail("آدرس فقط حروف انگلیسی کوچک، عدد و خط تیره.");
  if (!post.title || !post.summary || !post.body) return fail("عنوان، خلاصه و متن را پر کن.");
  try {
    await supportDb(isId(data?.id) ? `nexvor_posts?id=eq.${data.id}` : "nexvor_posts", { method: isId(data?.id) ? "PATCH" : "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(post) });
    return NextResponse.json({ ok: true });
  } catch { return fail("ذخیره نشد؛ شاید این آدرس تکراری است.", 409); }
}

export async function DELETE(request: Request) {
  if (!(await authorized())) return fail("دسترسی نداری.", 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!isId(id)) return fail("شناسه نامعتبر است.");
  try { await supportDb(`nexvor_posts?id=eq.${id}`, { method: "DELETE" }); return NextResponse.json({ ok: true }); }
  catch { return fail("حذف نشد.", 503); }
}
