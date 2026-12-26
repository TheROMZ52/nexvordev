"use client";

import { useCallback, useEffect, useState } from "react";

type Entry = { id: string; author: string; body: string };
type Topic = Entry & { title: string; locked: boolean; nexvor_forum_replies: Entry[] };

export default function ForumAdmin() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [pending, setPending] = useState("");

  const load = useCallback(async () => {
    const result = await fetch("/api/support/admin/forum").then(response => response.json()).catch(() => ({}));
    if (result.ok) setTopics(result.topics);
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function act(body: object) {
    await fetch("/api/support/admin/forum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setPending(""); await load();
  }
  const remove = (id: string, kind: "topic" | "reply") => (
    <button type="button" onClick={() => pending === id ? void act({ id, kind, action: "delete" }) : setPending(id)}>{pending === id ? "مطمئنی؟" : "حذف"}</button>
  );

  return (
    <div className="blog-admin">
      {topics.map(topic => (
        <details key={topic.id}>
          <summary>{topic.title} ({topic.author})</summary>
          <p>{topic.body}</p>
          <button type="button" onClick={() => void act({ id: topic.id, action: "lock", locked: !topic.locked })}>{topic.locked ? "باز کردن" : "قفل"}</button> {remove(topic.id, "topic")}
          {topic.nexvor_forum_replies.map(reply => <p key={reply.id}>{reply.author}: {reply.body} {remove(reply.id, "reply")}</p>)}
        </details>
      ))}
    </div>
  );
}
