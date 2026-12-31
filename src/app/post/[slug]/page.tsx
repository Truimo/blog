import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleFooter } from "@/components/article/article-footer";
import { ArticleHeader } from "@/components/article/article-header";
import { ArticleFrame } from "@/components/article/article-layout";
import { ArticleSkeleton } from "@/components/article/article-skeleton";
import { ArticleToc, ArticleTocMobile } from "@/components/article/article-toc";
import { MIN_TOC_ITEMS } from "@/components/article/article-toc-utils";
import { ReadingProgress } from "@/components/article/reading-progress";
import { readingMinutes } from "@/components/article/reading-time";
import { NotionRenderer } from "@/components/notion/notion-renderer";
import { buildOutline } from "@/components/notion/outline";
import { getPage, getPost, getPostSlugs } from "@/lib/notion";
import {
  blogAuthor,
  blogDescription,
  blogIcon,
  blogLink,
  blogTitle,
} from "@/lib/site-info";
import type { Block } from "@/types";

export const ensureStatic = "prefetch";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/post/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "未找到文章" };

  const canonical = `${blogLink}/post/${encodeURIComponent(post.slug)}`;
  const description =
    post.excerpt.length === 0
      ? `本篇文章有关：${post.title}，来自${blogDescription}。`
      : post.excerpt;
  const image = post.cover || blogIcon;

  return {
    title: post.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${post.title} - ${blogTitle}`,
      description,
      publishedTime: post.date || undefined,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
    },
  };
}

export default function PostPage(props: PageProps<"/post/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <PostContent params={props.params} />
    </Suspense>
  );
}

async function PostContent({
  params,
}: Pick<PageProps<"/post/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const blocks = (await getPage(post.id)) as Block[];

  const outline = buildOutline(blocks);
  const minutes = readingMinutes(blocks);
  const canonical = `${blogLink}/post/${encodeURIComponent(post.slug)}`;
  const description =
    post.excerpt.length === 0
      ? `本篇文章有关：${post.title}，来自${blogDescription}。`
      : post.excerpt;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    datePublished: post.date || undefined,
    author: { "@type": "Person", name: blogAuthor, url: blogLink },
    mainEntityOfPage: canonical,
    image: post.cover || undefined,
    timeRequired: `PT${minutes}M`,
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD with escaped angle brackets
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <ReadingProgress />
      <ArticleFrame
        toc={
          outline.toc.length >= MIN_TOC_ITEMS ? (
            <ArticleToc items={outline.toc} />
          ) : undefined
        }
      >
        <article className="min-w-0" aria-labelledby="post-title">
          <ArticleHeader post={post} minutes={minutes} />
          <ArticleTocMobile items={outline.toc} />
          <div className="article-body">
            <NotionRenderer blocks={blocks} outline={outline} />
          </div>
          <ArticleFooter title={post.title} link={canonical} />
        </article>
      </ArticleFrame>
    </>
  );
}
