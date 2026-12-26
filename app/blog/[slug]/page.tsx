import "../../metro.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site-chrome";
import { postDate, publishedPosts } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => { const { slug } = await params; return (await publishedPosts()).find(post => post.slug === slug); };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await find(params);
  return post ? { title: post.title, description: post.summary, alternates: { canonical: `/blog/${post.slug}` } } : {};
}

export default async function PostPage({ params }: Props) {
  const post = await find(params);
  if (!post) notFound();
  return (
    <PageShell active="/blog">
      <article className="hx-wrap mt-blog">
        <Link href="/blog">→ همه‌ی مقاله‌ها</Link>
        <h1>{post.title}</h1>
        <small>{postDate(post.created_at)}</small>
        {post.body.split(/\n{2,}/).map((text, i) => text.startsWith("## ") ? <h2 key={i}>{text.slice(3)}</h2> : <p key={i}>{text}</p>)}
      </article>
    </PageShell>
  );
}
