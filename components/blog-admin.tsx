"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Post } from "@/lib/posts";

const empty = { id: "", slug: "", title: "", summary: "", body: "", published: false };
const url = "/api/support/admin/posts";

export default function BlogAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(false);

  const load = useCallback(async () => {
    const result = await fetch(url).then(response => response.json()).catch(() => ({}));
    if (result.ok) setPosts(result.posts); else setMessage(result.error || "خواندن مقاله‌ها انجام نشد.");
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function send(input: string, init: RequestInit, done: string) {
    const result = await fetch(input, init).then(response => response.json()).catch(() => ({}));
    setMessage(result.ok ? done : result.error || "انجام نشد.");
    if (result.ok) { setForm(empty); setConfirm(false); await load(); }
  }
  const save = (event: FormEvent) => { event.preventDefault(); void send(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }, "ذخیره شد."); };
  const set = (key: "slug" | "title" | "summary" | "body") => (event: { target: { value: string } }) => setForm({ ...form, [key]: event.target.value });

  return (
    <div className="blog-admin">
      <div className="blog-admin-list">
        <button type="button" onClick={() => { setForm(empty); setConfirm(false); }}>+ مقاله‌ی جدید</button>
        {posts.map(post => <button type="button" key={post.id} onClick={() => { setForm(post); setConfirm(false); }}>{post.title}{post.published ? "" : " (پیش‌نویس)"}</button>)}
      </div>
      <form onSubmit={save}>
        <input placeholder="عنوان" value={form.title} onChange={set("title")} required />
        <input placeholder="آدرس انگلیسی، مثل my-first-post" dir="ltr" value={form.slug} onChange={set("slug")} required />
        <input placeholder="خلاصه" value={form.summary} onChange={set("summary")} required />
        <textarea placeholder="متن؛ بین پاراگراف‌ها یک خط خالی. تیتر با ## شروع شود." rows={12} value={form.body} onChange={set("body")} required />
        <label><input type="checkbox" checked={form.published} onChange={event => setForm({ ...form, published: event.target.checked })} /> منتشر شود</label>
        <button type="submit">ذخیره</button>
        {form.id && <button type="button" onClick={() => confirm ? void send(`${url}?id=${form.id}`, { method: "DELETE" }, "حذف شد.") : setConfirm(true)}>{confirm ? "مطمئنی؟ دوباره بزن" : "حذف"}</button>}
        <p role="status">{message}</p>
      </form>
    </div>
  );
}
