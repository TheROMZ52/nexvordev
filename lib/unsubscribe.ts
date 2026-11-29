import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { siteUrl } from "@/lib/site";

function secret() {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPPORT_ADMIN_PASSWORD || "";
}

export function unsubscribeToken(userId: string) {
  return createHmac("sha256", secret()).update(`unsub:${userId}`).digest("hex").slice(0, 40);
}

export function verifyUnsubscribeToken(userId: string, token: string) {
  if (!secret() || !token) return false;
  const expected = Buffer.from(unsubscribeToken(userId));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export const unsubscribeUrl = (userId: string) => `${siteUrl}/api/unsubscribe?u=${encodeURIComponent(userId)}&t=${unsubscribeToken(userId)}`;
