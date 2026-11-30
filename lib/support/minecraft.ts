import "server-only";
import { supportDb } from "@/lib/support/server";

export const MINECRAFT_PREFIX = "[Minecraft] ";

/** Sends an admin reply / status change of a Minecraft-origin ticket back to the Minecraft site. Never throws. */
export async function mirrorToMinecraft(ticketId: string, payload: { body?: string; status?: string }) {
  const base = process.env.MC_SITE_URL;
  const secret = process.env.MC_SITE_SECRET;
  if (!base || !secret) return;
  try {
    const rows = await supportDb(`nexvor_support_tickets?id=eq.${encodeURIComponent(ticketId)}&select=subject&limit=1`) as Array<{ subject: string }> | null;
    if (!rows?.[0]?.subject?.startsWith(MINECRAFT_PREFIX)) return;
    await fetch(`${base.replace(/\/$/, "")}/api/integrations/nexvor/ticket-reply`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-integration-secret": secret },
      body: JSON.stringify({ mainTicketId: ticketId, ...payload }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // the ticket is already updated on this side
  }
}
