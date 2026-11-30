import { NextResponse } from "next/server";
import { integrationAuthorized } from "@/lib/integrations";
import { cleanText } from "@/lib/support/server";
import { notifyAdminAboutMinecraftTicket } from "@/lib/support/telegram";

export const runtime = "nodejs";

// Called by the Minecraft site when a ticket is created or a player replies.
export async function POST(request: Request) {
  if (!integrationAuthorized(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const body = await request.json();
    const event = body.event === "reply" ? "reply" : "created";
    const adminUrl = typeof body.adminUrl === "string" && /^https:\/\/[a-z0-9.-]+\.nexvordev\.ir\//i.test(body.adminUrl) ? body.adminUrl : "https://site.nexvordev.ir/admin";
    await notifyAdminAboutMinecraftTicket({
      event,
      ticketId: cleanText(String(body.ticketId ?? ""), 40),
      username: cleanText(body.username, 40),
      subject: cleanText(body.subject, 200),
      message: cleanText(body.message, 4000),
      adminUrl,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
}
