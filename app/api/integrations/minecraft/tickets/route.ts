import { NextResponse } from "next/server";
import { integrationAuthorized } from "@/lib/integrations";
import { limited, HOURS } from "@/lib/rate-limit";
import { cleanText, hashAccessToken, newAccessToken, supportDb } from "@/lib/support/server";
import { MINECRAFT_PREFIX } from "@/lib/support/minecraft";
import { notifyAdminAboutNewTicket } from "@/lib/support/telegram";

export const runtime = "nodejs";

// A Minecraft-site player opened a ticket: create it in the main support system and ping the admin bot.
export async function POST(request: Request) {
  if (!integrationAuthorized(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = await request.json();
    const userId = typeof body.userId === "string" ? body.userId : "";
    const first_name = cleanText(body.firstName, 60);
    const last_name = cleanText(body.lastName, 60);
    const telegram_username = cleanText(body.telegram, 40).replace(/^@/, "");
    const subject = cleanText(body.subject, 120);
    const message = cleanText(body.message, 4000);
    const username = cleanText(body.username, 20);
    const age = Number(body.age);
    if (!/^[0-9a-f-]{36}$/i.test(userId) || !first_name || !last_name || !subject || !message || !Number.isInteger(age) || age < 13 || age > 110) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
    if (!/^[a-zA-Z0-9_]{4,32}$/.test(telegram_username)) return NextResponse.json({ error: "invalid telegram" }, { status: 400 });
    if (await limited(`mc-ticket:${userId}`, 5, HOURS)) return NextResponse.json({ error: "rate" }, { status: 429 });
    const open = await supportDb(`nexvor_support_tickets?user_id=eq.${encodeURIComponent(userId)}&status=neq.closed&select=id`) as Array<{ id: string }>;
    if ((open?.length || 0) >= 5) return NextResponse.json({ error: "too many open" }, { status: 429 });

    const tickets = await supportDb("nexvor_support_tickets", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        first_name, last_name, age, telegram_username, user_id: userId,
        subject: `${MINECRAFT_PREFIX}${subject}`.slice(0, 140),
        access_token_hash: hashAccessToken(newAccessToken()),
      }),
    }) as Array<{ id: string }>;
    const ticket = tickets?.[0];
    if (!ticket?.id) throw new Error("ticket not created");
    try {
      await supportDb("nexvor_support_messages", { method: "POST", body: JSON.stringify({ ticket_id: ticket.id, sender_role: "customer", body: username ? `${message}\n\n— بازیکن: ${username}` : message }) });
    } catch (error) {
      await supportDb(`nexvor_support_tickets?id=eq.${ticket.id}`, { method: "DELETE" }).catch(() => null);
      throw error;
    }
    await notifyAdminAboutNewTicket(ticket.id).catch(() => null);
    return NextResponse.json({ ticketId: ticket.id });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 503 });
  }
}
