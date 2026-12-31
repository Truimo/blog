import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getAllPosts } from "@/lib/notion";
import { blogLink } from "@/lib/site-info";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const entries: MetadataRoute.Sitemap = [
    {
      url: blogLink,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${blogLink}/friends`,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  try {
    const posts = await getAllPosts();
    for (const post of posts) {
      const time =
        post.date && !Number.isNaN(new Date(post.date).getTime())
          ? new Date(post.date).toISOString()
          : undefined;
      entries.push({
        url: `${blogLink}/post/${encodeURIComponent(post.slug)}`,
        lastModified: time,
        changeFrequency: "weekly",
      });
    }
  } catch {
    // Return the static entries if Notion is unreachable.
  }

  return entries;
}
