import type { Route } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Category, Tags, Time } from "@/components/post-meta";
import { getPosts } from "@/lib/notion";
import {
  blogDescription,
  blogLink,
  blogName,
  blogTitle,
} from "@/lib/site-info";
import { formatDate } from "@/lib/time";
import type { PostMeta } from "@/types";

export const metadata = {
  title: { absolute: blogTitle },
  alternates: { canonical: blogLink },
};

const PAGE_SIZE = 10;

/** 骨架行数与真实列表的每页条数一致，页脚不会先露头再被推开 */
const SKELETON_ROWS = Array.from({ length: PAGE_SIZE }, (_, i) => `s${i}`);

export default function HomePage(props: PageProps<"/">) {
  return (
    <>
      <header className="mb-10">
        <h1 className="text-balance font-bold text-display text-ink">
          {blogName}
        </h1>
        <p className="mt-3 max-w-2xl text-callout text-ink-secondary leading-relaxed">
          {blogDescription}：记录技术、阅读与生活里值得留下的片段。
        </p>
        <p className="mt-3">
          <a
            className="inline-flex min-h-11 items-center gap-1.5 text-callout text-ink-secondary transition-colors hover:text-link-hover"
            href="/feed"
          >
            <RssIcon />
            RSS 订阅
          </a>
        </p>
      </header>
      <Suspense fallback={<PostListSkeleton />}>
        <PostList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

/**
 * 游标分页用一条「来路」链（`trail`）表达位置，而不是单个 `prev`：
 * - `trail` 是从第 2 页到**上一页**的游标列表，用 `,` 连接（游标是 UUID，不会含逗号），
 *   当前的游标仍放在 `cursor` 里——所以第 N 页的完整链条是 `[...trail, cursor]`
 * - 「下一页」= 链条接上下一段的游标；「上一页」= 链条去掉末项
 * 这样往回退几步都能算得出来，每一页依旧可收藏、可刷新、可分享。
 */
const TRAIL_SEPARATOR = ",";

function parseTrail(raw: string | string[] | undefined): string[] {
  if (typeof raw !== "string" || raw === "") return [];
  return raw.split(TRAIL_SEPARATOR).filter((item) => item !== "");
}

function buildHref(trail: string[]): Route {
  if (trail.length === 0) return "/" as Route;
  const cursor = trail[trail.length - 1];
  const search = new URLSearchParams({ cursor });
  if (trail.length > 1) {
    search.set("trail", trail.slice(0, -1).join(TRAIL_SEPARATOR));
  }
  return `/?${search.toString()}` as Route;
}

async function PostList({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { cursor, trail } = await searchParams;
  const cursorStr = typeof cursor === "string" && cursor ? cursor : undefined;
  const trailList = parseTrail(trail);

  const data = await loadPosts(cursorStr);
  const degraded = cursorStr !== undefined && data.degraded;

  if (data.posts.length === 0) {
    return <EmptyState />;
  }

  const groups = groupByYear(data.posts);

  return (
    <>
      {degraded && (
        <p className="mb-6 rounded-lg border border-separator bg-surface px-4 py-3 text-callout text-ink-secondary">
          这一页的地址已经失效，已经从最新一篇重新开始。
        </p>
      )}
      <div className="flex flex-col">
        {groups.map(([year, posts]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2
              className="sticky top-(--header-h) z-10 bg-canvas py-2 font-medium text-caption text-ink-secondary tabular-nums tracking-[0.08em]"
              id={`year-${year}`}
            >
              {year}
            </h2>
            <div className="flex flex-col">
              {posts.map((post) => (
                <PostItem key={post.slug} post={post} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <Pagination
        hasMore={data.hasMore}
        nextCursor={data.nextCursor}
        currentCursor={degraded ? undefined : cursorStr}
        trail={degraded ? [] : trailList}
      />
    </>
  );
}

async function loadPosts(cursor: string | undefined): Promise<
  Awaited<ReturnType<typeof getPosts>> & {
    degraded: boolean;
  }
> {
  if (!cursor) {
    return { ...(await getPosts({ pageSize: PAGE_SIZE })), degraded: false };
  }

  const page = await getPosts({ pageSize: PAGE_SIZE, cursor });
  /*
   * 降级的两个信号都由 `getPosts` 自己给出：
   * - `invalidCursor`：Notion 把游标判为非法。判定必须在缓存函数内部做完——
   *   跨过 `'use cache'` 边界的错误已被换成只带 digest 的通用 `Error`，这里无从分辨。
   * - 接口没报错但返回空页：游标指向的内容已经不在了。分页链接只在 `hasMore` 时生成，
   *   所以「带了游标却零条」只可能是游标坏了。
   * Notion 5xx / 限流 / 网络抖动不属于这两种，继续往上抛进错误页——
   * 否则同一次故障会在首页报错、在翻页时伪装成「地址失效」。
   */
  if (page.invalidCursor || page.posts.length === 0) {
    return { ...(await getPosts({ pageSize: PAGE_SIZE })), degraded: true };
  }
  return { ...page, degraded: false };
}

function groupByYear(posts: PostMeta[]): [string, PostMeta[]][] {
  const groups = new Map<string, PostMeta[]>();
  for (const post of posts) {
    const year = formatDate(post.date, "YYYY") || "更早";
    const bucket = groups.get(year);
    if (bucket) {
      bucket.push(post);
    } else {
      groups.set(year, [post]);
    }
  }
  return [...groups.entries()];
}

function Pagination({
  hasMore,
  nextCursor,
  currentCursor,
  trail,
}: {
  hasMore: boolean;
  nextCursor: string | null;
  currentCursor: string | undefined;
  trail: string[];
}) {
  const buttonClass =
    "inline-flex min-h-11 items-center rounded-full border border-separator px-4 text-callout text-ink transition-colors hover:border-link hover:text-link-hover";

  // 完整链条：来路（trail）+ 本页游标。第 1 页链条为空。
  const chain = currentCursor ? [...trail, currentCursor] : trail;
  // 上一页 = 链条去掉末项；链条已空说明本页就是第 2 页，回首页
  const prevHref = buildHref(chain.slice(0, -1));
  // 下一页 = 链条接上下一个游标。这里必须接 `nextCursor`：接 `currentCursor`
  // 会让第 1 页的「下一页」指回自己（链条为空时 buildHref 返回 "/"）。
  const nextHref = nextCursor ? buildHref([...chain, nextCursor]) : null;

  return (
    <div className="mt-10 mb-4">
      {!hasMore && (
        <p className="mb-6 text-center text-callout text-ink-secondary">
          已经到底啦，去看看
          <Link
            className="mx-1 text-link underline underline-offset-2 transition-colors hover:text-link-hover"
            href="/friends"
          >
            朋友们的博客
          </Link>
          。
        </p>
      )}
      {(currentCursor || nextHref) && (
        <nav className="flex items-center justify-end gap-3" aria-label="分页">
          {currentCursor && (
            // 默认（无 JS / 预取关闭）就是普通文档导航，不依赖 history.back()
            <Link className={buttonClass} href={prevHref} rel="prev">
              ← 上一页
            </Link>
          )}
          {nextHref && (
            <Link className={buttonClass} href={nextHref} rel="next">
              下一页 →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

/**
 * 条目：标题 → 元信息 → 摘要。
 * 标题链接用 `after:absolute` 把命中区域拉满整条，条目里没有第二个链接，不会互相遮挡。
 */
function PostItem({ post }: { post: PostMeta }) {
  return (
    <article className="group relative border-separator border-b py-7 last:border-b-0">
      <h3 className="text-balance font-semibold text-ink text-title-3 leading-snug">
        <Link
          className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-link"
          href={`/post/${post.slug}`}
        >
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 text-caption text-ink-secondary">
        <Time datetime={post.date} />
        <Separator />
        <Category category={post.category} />
        {post.tags.length > 0 && <Separator />}
        <Tags tags={post.tags} />
      </p>
      <p className="mt-3 text-body text-ink-secondary">{post.excerpt}</p>
    </article>
  );
}

function Separator() {
  return <span aria-hidden="true">·</span>;
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-separator border-dashed bg-surface px-6 py-16 text-center">
      <p className="font-semibold text-ink text-title-3">这里还没有文章</p>
      <p className="mt-2 text-callout text-ink-secondary">
        内容正在整理中，欢迎先去看看
        <Link
          className="mx-1 text-link underline underline-offset-2 transition-colors hover:text-link-hover"
          href="/friends"
        >
          朋友们的博客
        </Link>
        。
      </p>
    </div>
  );
}

/**
 * 加载骨架：形状与真实条目一一对应（标题行 / 元信息行 / 两行摘要），
 * 并用 role="status" 把「正在加载」播报给读屏用户。
 */
function PostListSkeleton() {
  return (
    <output className="flex flex-col" aria-busy="true" aria-live="polite">
      <span className="sr-only">正在加载文章列表</span>
      {SKELETON_ROWS.map((k) => (
        <div key={k} className="border-separator border-b py-7 first:pt-0">
          <div className="skeleton-bar h-5 w-2/3 motion-safe:animate-pulse" />
          <div className="skeleton-bar mt-3 h-3 w-1/3 motion-safe:animate-pulse" />
          <div className="skeleton-bar mt-4 h-4 w-full motion-safe:animate-pulse" />
          <div className="skeleton-bar mt-2 h-4 w-4/5 motion-safe:animate-pulse" />
        </div>
      ))}
    </output>
  );
}

function RssIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <circle cx="6.2" cy="17.8" r="2.2" />
      <path d="M4 10.4v3.2A6.4 6.4 0 0 1 10.4 20h3.2A9.6 9.6 0 0 0 4 10.4Z" />
      <path d="M4 4.6v3.2A12.2 12.2 0 0 1 16.2 20h3.2A15.4 15.4 0 0 0 4 4.6Z" />
    </svg>
  );
}
