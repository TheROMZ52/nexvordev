import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { siteUrl } from "@/lib/site";

let transporter: Transporter | null = null;

function mailer() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) throw new Error("SMTP is not configured");
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass }, connectionTimeout: 12000, greetingTimeout: 12000, socketTimeout: 20000 });
  return transporter;
}

export type MailAttachment = { filename: string; content: Buffer; contentType: string };

export async function sendMail(input: { to: string; subject: string; html: string; text: string; attachments?: MailAttachment[]; headers?: Record<string, string> }) {
  const info = await mailer().sendMail({
    from: process.env.SMTP_FROM || `NexvorDEV <${process.env.SMTP_USER}>`,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    attachments: input.attachments,
    headers: { "X-Auto-Response-Suppress": "OOF, AutoReply", ...input.headers },
  });
  return info.messageId;
}

export const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] as string);

const links = [
  { label: "وب‌سایت", href: siteUrl },
  { label: "کانال تلگرام", href: "https://t.me/NexvorDeveloper" },
  { label: "گروه تلگرام", href: "https://t.me/NexvorDeveloper_Gap" },
  { label: "بات پشتیبانی", href: "https://t.me/nexvordevbot" },
];

/** Highlighted box for codes, amounts or short notes inside an email body. */
export const callout = (html: string, tone: "info" | "code" = "info") =>
  tone === "code"
    ? `<div dir="ltr" style="margin:18px 0;padding:20px;background:linear-gradient(135deg,#eef6ff,#f1ecff);border:1px solid #cfdcf5;border-radius:16px;text-align:center;font:bold 32px Arial,sans-serif;letter-spacing:9px;color:#0b1633">${html}</div>`
    : `<div style="margin:18px 0;padding:16px 18px;background:#f4f7ff;border-right:4px solid #6b5bff;border-radius:12px;color:#2a3a56;font-size:14px;line-height:2">${html}</div>`;

export function layout(options: { preheader: string; title: string; body: string; button?: { label: string; href: string }; footer?: string; unsubscribe?: string }) {
  const button = options.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 6px"><tr><td align="center" bgcolor="#5cd6ff" style="border-radius:14px;background:#5cd6ff;background-image:linear-gradient(135deg,#7ae3ff,#8f7bff)"><a href="${esc(options.button.href)}" style="display:inline-block;padding:15px 38px;color:#050b1d;font:bold 15px Tahoma,Arial,sans-serif;text-decoration:none;border-radius:14px">${esc(options.button.label)}</a></td></tr></table><p style="margin:16px 0 0;color:#74839b;font-size:12px;line-height:1.9">اگر دکمه کار نکرد، این آدرس را در مرورگر باز کنید:<br><a href="${esc(options.button.href)}" style="color:#4a5bd4;word-break:break-all" dir="ltr">${esc(options.button.href)}</a></p>`
    : "";
  const linkRow = links.map(link => `<a href="${link.href}" style="color:#b8c7ee;text-decoration:none;margin:0 7px">${link.label}</a>`).join("<span style=\"color:#41507a\">·</span>");
  const unsubscribe = options.unsubscribe
    ? `<br><a href="${esc(options.unsubscribe)}" style="color:#8a9bc8;text-decoration:underline">لغو دریافت ایمیل‌های اطلاع‌رسانی</a>`
    : "";
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(options.title)}</title></head>
<body style="margin:0;padding:0;background:#080d22;direction:rtl;font-family:Tahoma,Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(options.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#080d22;background-image:linear-gradient(180deg,#0b1233,#080d22);padding:30px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid #27325f">
<tr><td style="background:#0b1a44;background-image:linear-gradient(135deg,#0a2a63 0%,#3b2f9e 60%,#6b3fd0 100%);padding:26px 30px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="right" style="vertical-align:middle"><img src="${siteUrl}/nexvordev-logo.jpg" width="46" height="46" alt="NexvorDEV" style="border-radius:50%;vertical-align:middle;border:2px solid rgba(255,255,255,.35)"><span style="color:#ffffff;font:bold 20px Arial,sans-serif;vertical-align:middle;margin-right:12px" dir="ltr">NexvorDEV</span></td>
<td align="left" style="vertical-align:middle;color:#c9d6ff;font:12px Arial,sans-serif;letter-spacing:2px" dir="ltr">DIGITAL SOLUTIONS</td></tr></table></td></tr>
<tr><td style="height:5px;line-height:5px;font-size:0;background:#5cd6ff;background-image:linear-gradient(90deg,#5cd6ff,#8f7bff,#ff8a5c)">&nbsp;</td></tr>
<tr><td style="padding:36px 32px 30px;color:#26364d;font-size:15px;line-height:2.15;text-align:right"><h1 style="margin:0 0 6px;font-size:24px;line-height:1.5;color:#0b1633">${esc(options.title)}</h1><div style="width:54px;height:4px;border-radius:4px;background:#8f7bff;background-image:linear-gradient(90deg,#5cd6ff,#8f7bff);margin:0 0 20px"></div>${options.body}${button}</td></tr>
<tr><td style="padding:22px 30px;background:#0d1535;color:#8e9bc4;font-size:12px;line-height:2.1;text-align:center">${linkRow}<br><span style="color:#7d8ab5">${options.footer || "این ایمیل به‌صورت خودکار از طرف NexvorDEV ارسال شده است."}</span>${unsubscribe}</td></tr>
</table>
<p style="margin:16px 0 0;color:#5a6791;font-size:11px;text-align:center" dir="ltr">© NexvorDEV · nexvordev.ir</p>
</td></tr></table></body></html>`;
}

/** Announcement e-mail sent from the admin panel. The body is trusted HTML written by an admin. */
export function broadcastMessage(subject: string, bodyHtml: string, unsubscribe: string, button?: { label: string; href: string }) {
  const plain = bodyHtml.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
  return {
    subject,
    html: layout({ preheader: plain.slice(0, 110), title: subject, body: bodyHtml, button, unsubscribe }),
    text: `${plain}\n\n${button ? `${button.label}: ${button.href}\n\n` : ""}لغو دریافت ایمیل‌های اطلاع‌رسانی: ${unsubscribe}`,
  };
}

export function verifyEmailMessage(name: string, link: string) {
  return {
    subject: "تأیید ایمیل حساب NexvorDEV",
    html: layout({ preheader: "برای فعال‌سازی حساب، ایمیل خود را تأیید کنید.", title: "ایمیل خود را تأیید کنید", body: `<p style="margin:0">سلام ${esc(name)}،</p><p style="margin:12px 0 0">حساب شما در NexvorDEV ساخته شد. برای فعال‌سازی و ثبت سفارش و تیکت، لطفاً ایمیل خود را تأیید کنید. این لینک تا ۲۴ ساعت معتبر است.</p>`, button: { label: "تأیید ایمیل", href: link }, footer: "اگر شما این حساب را نساخته‌اید، این ایمیل را نادیده بگیرید." }),
    text: `سلام ${name}،\nبرای تأیید ایمیل و فعال‌سازی حساب NexvorDEV این لینک را باز کنید (۲۴ ساعت معتبر):\n${link}\n\nاگر شما این حساب را نساخته‌اید، این ایمیل را نادیده بگیرید.`,
  };
}

export function resetEmailMessage(name: string, link: string) {
  return {
    subject: "بازیابی رمز عبور NexvorDEV",
    html: layout({ preheader: "لینک تعیین رمز عبور جدید", title: "بازیابی رمز عبور", body: `<p style="margin:0">سلام ${esc(name)}،</p><p style="margin:12px 0 0">درخواست بازیابی رمز عبور حساب شما ثبت شد. برای تعیین رمز جدید از دکمه زیر استفاده کنید. این لینک تا یک ساعت معتبر است.</p>`, button: { label: "تعیین رمز جدید", href: link }, footer: "اگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید؛ رمز فعلی شما تغییری نمی‌کند." }),
    text: `سلام ${name}،\nبرای تعیین رمز جدید این لینک را باز کنید (یک ساعت معتبر):\n${link}\n\nاگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید.`,
  };
}

export function passwordChangedMessage(name: string) {
  return {
    subject: "رمز عبور حساب NexvorDEV تغییر کرد",
    html: layout({ preheader: "رمز عبور حساب شما تغییر کرد.", title: "رمز عبور تغییر کرد", body: `<p style="margin:0">سلام ${esc(name)}،</p><p style="margin:12px 0 0">رمز عبور حساب شما هم‌اکنون تغییر کرد. اگر این کار را شما انجام نداده‌اید، فوراً از بخش پشتیبانی یا تلگرام با ما تماس بگیرید.</p>` }),
    text: `سلام ${name}،\nرمز عبور حساب NexvorDEV شما تغییر کرد. اگر این کار را شما انجام نداده‌اید، فوراً با پشتیبانی تماس بگیرید.`,
  };
}

export function ticketReplyMessage(name: string, subject: string, snippet: string, link: string) {
  return {
    subject: `پاسخ جدید به تیکت: ${subject}`,
    html: layout({ preheader: "پشتیبانی NexvorDEV به تیکت شما پاسخ داد.", title: "پاسخ جدید از پشتیبانی", body: `<p style="margin:0">سلام ${esc(name)}،</p><p style="margin:12px 0 10px">به تیکت «${esc(subject)}» پاسخ جدیدی داده شد:</p><div style="padding:14px 18px;background:#f3f8fd;border-right:4px solid #5cd6ff;border-radius:8px;white-space:pre-wrap;color:#27384d">${esc(snippet)}</div>`, button: { label: "مشاهده و پاسخ", href: link } }),
    text: `سلام ${name}،\nبه تیکت «${subject}» پاسخ جدیدی داده شد:\n\n${snippet}\n\nمشاهده و پاسخ: ${link}`,
  };
}

export function telegramOtpMessage(name: string, code: string) {
  return {
    subject: "کد ورود به حساب NexvorDEV",
    html: layout({
      preheader: "کد یک‌بارمصرف ورود یا ثبت‌نام شما",
      title: "کد تأیید حساب",
      body: `<p style="margin:0">سلام ${esc(name)}،</p><p style="margin:12px 0 18px">برای تأیید هویت و اتصال حساب به تلگرام، کد زیر را در گفت‌وگوی بات وارد کنید. این کد فقط ۱۰ دقیقه اعتبار دارد و فقط یک‌بار قابل استفاده است.</p>${callout(esc(code), "code")}`,
      footer: "اگر این درخواست را شما نداده‌اید، این ایمیل را نادیده بگیرید. رمز عبور خود را در تلگرام ارسال نکنید.",
    }),
    text: `سلام ${name}،\nکد تأیید NexvorDEV: ${code}\nاین کد ۱۰ دقیقه اعتبار دارد و فقط یک‌بار استفاده می‌شود.\nاگر این درخواست را شما نداده‌اید، این ایمیل را نادیده بگیرید.`,
  };
}
