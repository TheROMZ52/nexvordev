import "../metro.css";
import type { Metadata } from "next";
import Link from "next/link";
import ForumForm from "@/components/forum-form";
import { PageShell } from "@/components/site-chrome";
import { postDate } from "@/lib/posts";
import { supportDb } from "@/lib/support/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "انجمن", alternates: { canonical: "/forum" } };

type Topic = { id: string; author: string; title: string; locked: boolean; created_at: string; nexvor_forum_replies: { count: number }[] };

export default async function ForumPage() {
  const topics = await supportDb("nexvor_forum_topics?select=id,author,title,locked,created_at,nexvor_forum_replies(count)&order=created_at.desc&limit=100").catch(() => []) as Topic[];
  return (
    <PageShell active="/forum">
      <section className="hx-wrap mt-blog">
        <h1>انجمن</h1>
        {topics.map(topic => (
          <Link className="mt-post" key={topic.id} href={`/forum/${topic.id}`}>
            <small>{topic.author} · {postDate(topic.created_at)}{topic.locked ? " · قفل" : ""}</small>
            <h2>{topic.title}</h2><p>{(topic.nexvor_forum_replies[0]?.count ?? 0).toLocaleString("fa-IR")} جواب</p>
          </Link>
        ))}
        <h2>تاپیک جدید</h2>
        <ForumForm />
      </section>
    </PageShell>
  );
}
