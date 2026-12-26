import { publishedPosts } from "@/lib/posts";
import type { MetadataRoute } from "next";

const siteUrl = "https://nexvordev.ir";

export const dynamic = "force-dynamic";

export default async function sitemap() : Promise<MetadataRoute.Sitemap> {
  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.7 },
    ...(await publishedPosts()).map(post => ({ url: `${siteUrl}/blog/${post.slug}`, lastModified: post.created_at })),
    { url: `${siteUrl}/pricing`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/subdomains`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/request`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
