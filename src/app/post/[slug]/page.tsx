import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/client/back-button";
import { NotionRenderer } from "@/components/notion/notion-renderer";
import { Category, PostCopyright, Tags, Time } from "@/components/post-meta";
import { getPage, getPost, getPostSlugs } from "@/lib/notion";
import {
  blogDescription,
  blogIcon,
  blogLink,
  blogTitle,
} from "@/lib/site-info";
import { clsxm } from "@/lib/utils";
import type { Block } from "@/types";

/** 标题区比正文宽一档，让标题与摘要能排得开 */
const HEADER_WIDTH = "mx-auto max-w-3xl";
/** 正文阅读宽度：约 40 个汉字/行（约 672px） */
const READING_WIDTH = "mx-auto max-w-2xl";

/** 骨架正文行数：贴近一屏半真实长文，页脚不会先被推开再拉回 */
const SKELETON_LINES = [
  "l1",
  "l2",
  "l3",
  "l4",
  "l5",
  "l6",
  "l7",
  "l8",
  "l9",
  "l10",
  "l11",
  "l12",
  "l13",
  "l14",
];

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

async function getPostMeta(slug: string) {
  return getPost(slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/post/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostMeta(slug);
  if (!post) return { title: "未找到文章" };

  const canonical = `${blogLink}/post/${post.slug}`;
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
    <Suspense fallback={<PostSkeleton />}>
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
  const blocks = await getPage(post.id);

  const canonical = `${blogLink}/post/${post.slug}`;
  const description =
    post.excerpt.length === 0
      ? `本篇文章有关：${post.title}，来自${blogDescription}。`
      : post.excerpt;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    datePublished: post.date,
    author: { "@type": "Person", name: "浅小沫", url: blogLink },
    mainEntityOfPage: canonical,
    image: post.cover || undefined,
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD with escaped angle brackets
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <div className={HEADER_WIDTH}>
        <header>
          <p className="text-caption text-ink-secondary">
            <Category category={post.category} />
          </p>
          <h1 className="mt-2 break-words text-balance font-bold text-ink text-title-2 md:text-display">
            {post.title}
          </h1>
          {post.excerpt.length > 0 && (
            <p className="mt-3 break-words text-callout text-ink-secondary leading-relaxed">
              {post.excerpt}
            </p>
          )}
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-separator border-b pb-4 text-caption text-ink-secondary">
            <Time datetime={post.date} />
            <span aria-hidden="true">•</span>
            <Tags tags={post.tags} />
          </p>
        </header>
      </div>
      <div className={READING_WIDTH}>
        <article className="article-body mt-8">
          <NotionRenderer blocks={blocks as Block[]} />
        </article>
        <PostCopyright slug={post.slug} title={post.title} />
        <div className="mt-10 print:hidden">
          <BackButton label="← 返回首页" />
        </div>
      </div>
    </>
  );
}

function PostSkeleton() {
  return (
    <output
      className={`${HEADER_WIDTH} block`}
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">正在加载文章</span>
      <div className="skeleton-bar h-3 w-1/4 motion-safe:animate-pulse" />
      <div className="skeleton-bar mt-4 h-9 w-3/4 motion-safe:animate-pulse" />
      <div className="skeleton-bar mt-3 h-4 w-1/2 motion-safe:animate-pulse" />
      <div className={`${READING_WIDTH} mt-8 space-y-3`}>
        {SKELETON_LINES.map((k, idx) => (
          <div
            key={k}
            className={clsxm(
              "skeleton-bar h-4 motion-safe:animate-pulse",
              idx % 5 === 4 ? "w-2/3" : "w-full",
            )}
          />
        ))}
      </div>
    </output>
  );
}
