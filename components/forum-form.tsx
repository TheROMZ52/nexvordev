"use client";

import { useState, type FormEvent } from "react";

export default function ForumForm({ topicId }: { topicId?: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    const result = await fetch("/api/forum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, topicId }) }).then(response => response.json()).catch(() => ({}));
    if (result.ok) { if (topicId) window.location.reload(); else window.location.assign(`/forum/${result.id}`); return; }
    setMessage(result.error || "ارسال نشد."); setBusy(false);
  }

  return (
    <form className="mt-form" onSubmit={submit}>
      <input name="author" placeholder="اسمت" minLength={2} maxLength={40} required />
      {!topicId && <input name="title" placeholder="عنوان تاپیک" minLength={4} maxLength={120} required />}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
      <textarea name="body" placeholder={topicId ? "جوابت" : "متن"} rows={5} minLength={2} maxLength={4000} required />
      <button className="hx-cta" type="submit" disabled={busy}>{busy ? "در حال ارسال…" : "ارسال"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
