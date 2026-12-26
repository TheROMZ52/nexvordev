import "server-only";

export async function rubikaCall(method: string, payload: Record<string, unknown>) {
  const token = process.env.RUBIKA_BOT_TOKEN;
  if (!token) throw new Error("Rubika bot is not configured");
  const response = await fetch(`https://botapi.rubika.ir/v3/${token}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => null) as { status?: string } | null;
  if (!response.ok || (result?.status && result.status !== "OK")) throw new Error(`Rubika ${method} failed`);
  return result;
}

export function sendRubikaMessage(chatId: string, text: string, buttons?: string[]) {
  return rubikaCall("sendMessage", {
    chat_id: chatId,
    text: text.slice(0, 4000),
    ...(buttons ? { chat_keypad_type: "New", chat_keypad: { resize_keyboard: true, rows: buttons.map((label, i) => ({ buttons: [{ id: String(i), type: "Simple", button_text: label }] })) } } : {}),
  });
}

// The shared messages are Telegram HTML; Rubika gets them as plain text.
export const plainText = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
