import "../../metro.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import ForumForm from "@/components/forum-form";
import { PageShell } from "@/components/site-chrome";
import { postDate } from "@/lib/posts";
import { supportDb } from "@/lib/support/server";

export const dynamic = "force-dynamic";

type Entry = { id: string; author: string; body: string; created_at: string };
type Topic = Entry & { title: string; locked: boolean; nexvor_forum_replies: Entry[] };

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [topic] = await supportDb(`nexvor_forum_topics?id=eq.${id}&select=*,nexvor_forum_replies(*)&nexvor_forum_replies.order=created_at.asc`) as Topic[];
  if (!topic) notFound();
  return (
    <PageShell active="/forum">
      <article className="hx-wrap mt-blog">
        <Link href="/forum">→ انجمن</Link>
        <h1>{topic.title}</h1>
        {[topic, ...topic.nexvor_forum_replies].map(entry => (
          <div className="mt-post" key={entry.id}><small>{entry.author} · {postDate(entry.created_at)}</small><p className="mt-text">{entry.body}</p></div>
        ))}
        {topic.locked ? <p>این تاپیک قفل شده است.</p> : <ForumForm topicId={topic.id} />}
      </article>
    </PageShell>
  );
}
