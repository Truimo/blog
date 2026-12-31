import { cacheLife } from "next/cache";
import { getPosts } from "@/lib/notion";
import { blogDescription, blogLink, blogTitle } from "@/lib/site-info";
import type { PostMeta } from "@/types";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return Number.isNaN(date.getTime()) ? "" : date.toUTCString();
}

function renderItem(post: PostMeta): string {
  const link = `${blogLink}/post/${encodeURIComponent(post.slug)}`;
  const safeLink = escapeXml(link);
  const pubDate = toRfc822(post.date);
  const description = post.excerpt
    ? escapeXml(post.excerpt)
    : `本篇文章有关：${escapeXml(post.title)}，来自${escapeXml(blogDescription)}。`;
  return `  <item>
    <title>${escapeXml(post.title)}</title>
    <link>${safeLink}</link>
    <guid isPermaLink="true">${safeLink}</guid>
    ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
    <description>${description}</description>
    ${post.category.name ? `<category>${escapeXml(post.category.name)}</category>` : ""}
  </item>`;
}

function renderRss(posts: PostMeta[]): string {
  const validPosts = posts.filter((post) => post.slug.length > 0);
  // 用最新文章日期做 lastBuildDate，避免 build 期的非确定性 Date.now()
  const lastBuildDate = validPosts[0]?.date ? toRfc822(validPosts[0].date) : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${escapeXml(blogTitle)}</title>
  <link>${escapeXml(blogLink)}</link>
  <description>${escapeXml(blogDescription)}</description>
  <language>zh-CN</language>
  <atom:link href="${escapeXml(`${blogLink}/feed`)}" rel="self" type="application/rss+xml" />
  ${lastBuildDate ? `<lastBuildDate>${lastBuildDate}</lastBuildDate>` : ""}
${validPosts.map(renderItem).join("\n")}
</channel>
</rss>`;
}

// use cache 不能直接写在 GET 里，抽成 helper（Next 16 Cache Components 要求）
async function buildFeed(): Promise<string> {
  "use cache";
  cacheLife("hours");
  const { posts } = await getPosts({ pageSize: 20 });
  return renderRss(posts);
}

export async function GET() {
  return new Response(await buildFeed(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
