import "../metro.css";
import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/site-chrome";
import { postDate, posts } from "@/lib/posts";

export const metadata: Metadata = { title: "مقاله‌ها", alternates: { canonical: "/blog" } };

export default function BlogPage() {
  return (
    <PageShell active="/blog">
      <section className="hx-wrap mt-blog">
        <h1>مقاله‌ها</h1>
        {posts.map(post => (
          <Link className="mt-post" key={post.slug} href={`/blog/${post.slug}`}>
            <small>{postDate(post.date)}</small><h2>{post.title}</h2><p>{post.summary}</p>
          </Link>
        ))}
      </section>
    </PageShell>
  );
}
