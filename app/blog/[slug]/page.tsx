import "../../metro.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/site-chrome";
import { postDate, posts } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => { const { slug } = await params; return posts.find(post => post.slug === slug); };

export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));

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
        <small>{postDate(post.date)}</small>
        {post.body.map(text => text.startsWith("## ") ? <h2 key={text}>{text.slice(3)}</h2> : <p key={text}>{text}</p>)}
      </article>
    </PageShell>
  );
}
