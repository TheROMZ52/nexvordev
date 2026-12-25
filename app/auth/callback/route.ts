import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { updateAuthUser } from "@/lib/supabase/admin";
import { unlinkTelegram } from "@/lib/telegram/link";
import { scrambledPassword } from "@/lib/telegram/signup";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const store = await cookies();
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      cookies: {
        getAll: () => store.getAll(),
        setAll: list => list.forEach(({ name, value, options }) => store.set(name, value, options)),
      },
    });
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const user = data.user;
      if (user?.app_metadata?.tg_verified) {
        await updateAuthUser(user.id, { password: scrambledPassword(), app_metadata: { tg_verified: false } });
        await unlinkTelegram(user.id);
      }
      const next = searchParams.get("next") || "";
      return NextResponse.redirect(`${origin}${next.startsWith("/") && !next.startsWith("//") ? next : "/account"}`);
    }
  }
  return NextResponse.redirect(`${origin}/account?error=auth`);
}
