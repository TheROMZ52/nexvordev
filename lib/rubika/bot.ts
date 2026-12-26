import "server-only";
import { HOURS, limited } from "@/lib/rate-limit";
import { sendRubikaMessage } from "@/lib/rubika/api";
import { serviceGroups } from "@/lib/services";
import { supportDb } from "@/lib/support/server";
import { notifyAdminAboutNewServiceRequest, notifyAdminAboutOrderMessage } from "@/lib/support/telegram";

const ORDER = "📝 ثبت سفارش", SUPPORT = "💬 پشتیبانی", TRACK = "📦 سفارش‌های من", CANCEL = "انصراف";
const menu = [ORDER, SUPPORT, TRACK];
const statusNames: Record<string, string> = { new: "جدید", reviewing: "در حال بررسی", in_progress: "در حال انجام", completed: "تکمیل‌شده", rejected: "رد شده" };

type Data = { group?: number; service?: string; name?: string };

export async function handleRubikaText(chatId: string, input: string) {
  const id = `rubika:${chatId}`;
  const key = encodeURIComponent(id);
  const text = input.trim().slice(0, 3000);
  const say = (message: string, buttons = [CANCEL]) => sendRubikaMessage(chatId, message, buttons);
  const setState = (state: string, data: Data = {}) => supportDb("nexvor_bot_sessions?on_conflict=chat_id", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ chat_id: id, state, data, updated_at: new Date().toISOString() }),
  });
  const clear = () => supportDb(`nexvor_bot_sessions?chat_id=eq.${key}`, { method: "DELETE" });

  if (text === "/start" || text === CANCEL) { await clear(); return say("سلام! به NexvorDEV خوش اومدی. چیکار کنیم؟", menu); }
  if (text === ORDER) { await setState("group"); return say("کدوم دسته؟", [...serviceGroups.map(g => g.label), CANCEL]); }
  if (text === SUPPORT) { await setState("details", { service: "پشتیبانی" }); return say("مشکل یا سؤالت رو کامل بنویس."); }
  if (text === TRACK) {
    const orders = await supportDb(`nexvor_service_requests?telegram_chat_id=eq.${key}&select=service_type,status&order=created_at.desc&limit=5`) as { service_type: string; status: string }[];
    return say(orders.length ? orders.map(o => `• ${o.service_type}: ${statusNames[o.status] ?? o.status}`).join("\n") : "هنوز سفارشی نداری.", menu);
  }

  const [session] = await supportDb(`nexvor_bot_sessions?chat_id=eq.${key}&select=state,data`) as { state: string; data: Data }[];
  const data = session?.data ?? {};

  if (session?.state === "group") {
    const group = serviceGroups.findIndex(g => g.label === text);
    if (group < 0) return say("یکی از دکمه‌ها رو بزن.", [...serviceGroups.map(g => g.label), CANCEL]);
    await setState("service", { group });
    return say("کدوم خدمت؟", [...serviceGroups[group].options, CANCEL]);
  }
  if (session?.state === "service") {
    const options: readonly string[] = serviceGroups[data.group ?? 0].options;
    if (!options.includes(text)) return say("یکی از دکمه‌ها رو بزن.", [...options, CANCEL]);
    await setState("details", { service: text });
    return say("توضیح بده دقیقاً چی می‌خوای.");
  }
  if (session?.state === "details" && data.service) {
    if (text.length < 10) return say("یه کم بیشتر توضیح بده.");
    if (await limited(`rubika:order:${chatId}`, 5, HOURS)) return say("درخواست‌ها زیاد شد؛ کمی بعد دوباره تلاش کن.", menu);
    const [row] = await supportDb("nexvor_service_requests", {
      method: "POST", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ customer_name: "کاربر روبیکا", telegram_contact: "روبیکا", service_type: data.service, priority: "normal", details: text, telegram_chat_id: id }),
    }) as { id: string }[];
    await supportDb("nexvor_order_messages", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ request_id: row.id, sender_role: "customer", body: text }) });
    await clear();
    await notifyAdminAboutNewServiceRequest(row.id).catch(() => null);
    return say("ثبت شد ✅ جواب همین‌جا برات میاد.", menu);
  }

  // Outside a flow, a message continues the latest open order.
  const [open] = await supportDb(`nexvor_service_requests?telegram_chat_id=eq.${key}&status=in.(new,reviewing,in_progress)&select=id&order=created_at.desc&limit=1`) as { id: string }[];
  if (!open || !text || await limited(`rubika:message:${chatId}`, 20, HOURS)) return say("از دکمه‌ها انتخاب کن.", menu);
  await supportDb("nexvor_order_messages", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ request_id: open.id, sender_role: "customer", body: text }) });
  await notifyAdminAboutOrderMessage(open.id).catch(() => null);
  return say("پیامت رسید ✅", menu);
}
