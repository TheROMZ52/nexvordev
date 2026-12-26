import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isAdminSessionValid, supportDb } from "@/lib/support/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const authorized = async () => isAdminSessionValid((await cookies()).get(ADMIN_COOKIE)?.value);
const deny = () => NextResponse.json({ ok: false, error: "دسترسی نداری." }, { status: 401 });

export async function GET() {
  if (!(await authorized())) return deny();
  const topics = await supportDb("nexvor_forum_topics?select=*,nexvor_forum_replies(*)&order=created_at.desc&limit=100");
  return NextResponse.json({ ok: true, topics });
}

export async function POST(request: Request) {
  if (!(await authorized())) return deny();
  const { id, kind, action, locked } = await request.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/.test(String(id))) return NextResponse.json({ ok: false }, { status: 400 });
  const table = kind === "reply" ? "nexvor_forum_replies" : "nexvor_forum_topics";
  if (action === "delete") await supportDb(`${table}?id=eq.${id}`, { method: "DELETE" });
  else if (action === "lock") await supportDb(`nexvor_forum_topics?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ locked: locked === true }) });
  return NextResponse.json({ ok: true });
}
