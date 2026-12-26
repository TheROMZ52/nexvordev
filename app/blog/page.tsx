import "../metro.css";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/site-chrome";
import { postDate, publishedPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "مقاله‌ها", alternates: { canonical: "/blog" } };

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await publishedPosts();
  return (
    <PageShell active="/blog">
      <section className="hx-wrap mt-blog">
        <h1>مقاله‌ها</h1>
        {posts.map(post => (
          <Link className="mt-post" key={post.slug} href={`/blog/${post.slug}`}>
            <small>{postDate(post.created_at)}</small><h2>{post.title}</h2><p>{post.summary}</p>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}
