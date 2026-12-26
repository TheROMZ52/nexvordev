import "server-only";
import { supportDb } from "@/lib/support/server";

export type Post = { id: string; slug: string; title: string; summary: string; body: string; published: boolean; created_at: string };

export async function publishedPosts(): Promise<Post[]> {
  try { return await supportDb("nexvor_posts?published=is.true&order=created_at.desc&limit=200") as Post[]; }
  catch { return []; }
}

export const postDate = (date: string) => new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(new Date(date));
