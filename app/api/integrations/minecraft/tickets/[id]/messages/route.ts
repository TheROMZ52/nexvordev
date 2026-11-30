import { NextResponse } from "next/server";
import { integrationAuthorized } from "@/lib/integrations";
import { limited, MINUTES } from "@/lib/rate-limit";
import { cleanText, supportDb } from "@/lib/support/server";
import { notifyAdminAboutCustomerMessage } from "@/lib/support/telegram";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

// A Minecraft-site player replied to a ticket that lives in the main support system.
export async function POST(request: Request, context: Context) {
  if (!integrationAuthorized(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const { id } = await context.params;
    const input = await request.json();
    const userId = typeof input.userId === "string" ? input.userId : "";
    const body = cleanText(input.body, 4000);
    if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36}$/i.test(userId) || !body) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const rows = await supportDb(`nexvor_support_tickets?id=eq.${encodeURIComponent(id)}&select=id,status,user_id&limit=1`) as Array<{ id: string; status: string; user_id: string }>;
    const ticket = rows?.[0];
    if (!ticket || ticket.user_id !== userId) return NextResponse.json({ error: "not found" }, { status: 404 });
    if (ticket.status === "closed") return NextResponse.json({ error: "closed" }, { status: 409 });
    if (await limited(`msg:${id}`, 20, 10 * MINUTES)) return NextResponse.json({ error: "rate" }, { status: 429 });
    await supportDb("nexvor_support_messages", { method: "POST", body: JSON.stringify({ ticket_id: id, sender_role: "customer", body }) });
    const now = new Date().toISOString();
    await supportDb(`nexvor_support_tickets?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status: "waiting", last_message_at: now, updated_at: now }) });
    await notifyAdminAboutCustomerMessage(id).catch(() => null);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 503 });
  }
}
