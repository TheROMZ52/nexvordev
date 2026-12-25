import "server-only";
import { randomBytes } from "node:crypto";
import { consumeEmailToken, createEmailToken, upsertProfile } from "@/lib/auth/account";
import { supportDb } from "@/lib/support/server";
import { updateAuthUser } from "@/lib/supabase/admin";
import { linkTelegramAccount } from "@/lib/telegram/link";

// Telegram start payloads are limited to 64 characters, so the hex token is sent as base64url.
export async function telegramSignupUrl(userId: string) {
  const token = await createEmailToken(userId, "verify", 30 * 60 * 1000);
  const bot = (process.env.TELEGRAM_BOT_USERNAME || "nexvordev").replace(/^@/, "");
  return `https://t.me/${bot}?start=v_${Buffer.from(token, "hex").toString("base64url")}`;
}

export async function completeTelegramSignup(payload: string, chatId: string, username?: string) {
  const taken = await supportDb(`nexvor_profiles?telegram_chat_id=eq.${encodeURIComponent(chatId)}&select=user_id&limit=1`) as unknown[];
  if (taken.length) return false;
  const userId = await consumeEmailToken(Buffer.from(payload, "base64url").toString("hex"), "verify");
  if (!userId) return false;
  const updated = await updateAuthUser(userId, { email_confirm: true, app_metadata: { tg_verified: true } });
  if (!updated.ok) return false;
  await upsertProfile({ user_id: userId, email_verified_at: new Date().toISOString() });
  return linkTelegramAccount(userId, chatId, username);
}

// Telegram does not prove ownership of the email. When the real owner signs in with
// Google/GitHub/Discord, drop the old password and Telegram link.
export function scrambledPassword() {
  return `${randomBytes(24).toString("hex")}Aa1`;
}
