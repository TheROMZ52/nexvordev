"use client";
import { useEffect, useState } from "react";
import { LoaderCircle, Mail, Send } from "lucide-react";

export default function BroadcastAdmin() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [testTo, setTestTo] = useState("");
  const [stats, setStats] = useState<{ recipients: number; optedOut: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ sent: number; failed: number } | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/support/admin/broadcast", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(setStats).catch(() => undefined);
  }, []);

  const payload = { subject, body, buttonLabel, buttonUrl };

  async function sendTest() {
    setBusy(true); setMessage(null);
    try {
      const response = await fetch("/api/support/admin/broadcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, testTo }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ارسال آزمایشی ناموفق بود.");
      setMessage({ kind: "ok", text: "ایمیل آزمایشی ارسال شد. صندوق ورودی یا اسپم رو نگاه کن." });
    } catch (e) { setMessage({ kind: "error", text: e instanceof Error ? e.message : "ارسال آزمایشی ناموفق بود." }); }
    finally { setBusy(false); }
  }

  async function sendAll() {
    if (!stats || stats.recipients === 0) return;
    if (!window.confirm(`این ایمیل برای ${stats.recipients} نفر ارسال می‌شه. مطمئنی؟`)) return;
    setBusy(true); setMessage(null); setProgress({ sent: 0, failed: 0 });
    let page = 1, sent = 0, failed = 0;
    try {
      for (;;) {
        const response = await fetch("/api/support/admin/broadcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, page }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "ارسال متوقف شد.");
        sent += data.sent; failed += data.failed; setProgress({ sent, failed });
        if (data.done) break;
        page = data.nextPage;
      }
      setMessage({ kind: "ok", text: `ارسال تموم شد: ${sent} موفق، ${failed} ناموفق.` });
    } catch (e) { setMessage({ kind: "error", text: `${e instanceof Error ? e.message : "ارسال متوقف شد."} (تا اینجا ${sent} ایمیل رفته)` }); }
    finally { setBusy(false); }
  }

  const ready = subject.trim().length >= 3 && body.trim().length >= 10;
  return <div className="broadcast">
    <header className="broadcast-head"><Mail size={22} /><div><h2>ایمیل همگانی</h2><p>به همه‌ی کاربران با ایمیل تأییدشده خبر بده. هر ایمیل لینک لغو اشتراک داره.</p></div>
      {stats && <div className="broadcast-count"><strong>{stats.recipients}</strong><span>گیرنده</span>{stats.optedOut > 0 && <em>{stats.optedOut} نفر لغو کرده‌اند</em>}</div>}</header>
    <label>موضوع<input value={subject} onChange={e => setSubject(e.target.value)} maxLength={150} placeholder="مثلاً: آپدیت جدید NexvorDEV" /></label>
    <label>متن ایمیل<textarea value={body} onChange={e => setBody(e.target.value)} rows={9} maxLength={8000} placeholder={"سلام!\n\nبا یه خط خالی پاراگراف جدا می‌شه."} /></label>
    <div className="broadcast-row">
      <label>متن دکمه (اختیاری)<input value={buttonLabel} onChange={e => setButtonLabel(e.target.value)} maxLength={40} placeholder="مشاهده" /></label>
      <label>آدرس دکمه (https)<input dir="ltr" value={buttonUrl} onChange={e => setButtonUrl(e.target.value)} placeholder="https://nexvordev.ir" /></label>
    </div>
    <div className="broadcast-actions">
      <div className="broadcast-test"><input dir="ltr" type="email" value={testTo} onChange={e => setTestTo(e.target.value)} placeholder="ایمیل برای تست" /><button type="button" className="button" disabled={busy || !ready || !testTo} onClick={sendTest}>ارسال آزمایشی</button></div>
      <button type="button" className="button button-primary" disabled={busy || !ready || !stats?.recipients} onClick={sendAll}>{busy ? <LoaderCircle className="spin" size={17} /> : <Send size={17} />} ارسال برای همه</button>
    </div>
    {progress && <p className="broadcast-progress">ارسال شده: {progress.sent} · ناموفق: {progress.failed}{stats ? ` · از ${stats.recipients}` : ""}</p>}
    {message && <p className={message.kind === "ok" ? "support-ok" : "support-error"}>{message.text}</p>}
  </div>;
}
