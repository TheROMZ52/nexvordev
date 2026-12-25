import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { consumeEmailToken, createEmailToken, createNotification, upsertProfile } from "@/lib/auth/account";
import { updateAuthUser } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  try {
    const userId = await consumeEmailToken(token, "verify");
    if (!userId) return NextResponse.redirect(`${siteUrl}/account?verify=invalid`);
    // The signup password may have been chosen by someone else using this address,
    // so discard it: only whoever opened the email gets to set the password.
    const updated = await updateAuthUser(userId, { email_confirm: true, password: `${randomBytes(24).toString("hex")}Aa1` });
    if (!updated.ok) return NextResponse.redirect(`${siteUrl}/account?verify=error`);
    await upsertProfile({ user_id: userId, email_verified_at: new Date().toISOString() });
    await createNotification(userId, "account", "حساب شما فعال شد", "ایمیل شما تأیید شد و می‌توانید سفارش و تیکت ثبت کنید.", "/account");
    const resetToken = await createEmailToken(userId, "reset", 60 * 60 * 1000);
    return NextResponse.redirect(`${siteUrl}/auth/reset?token=${resetToken}`);
  } catch {
    return NextResponse.redirect(`${siteUrl}/account?verify=error`);
  }
}
