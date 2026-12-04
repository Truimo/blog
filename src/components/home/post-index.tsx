import type { Route } from "next";
import Link from "next/link";
import { Category, Tags } from "@/components/post-meta";
import { getPosts } from "@/lib/notion";
import { formatDate } from "@/lib/time";
import type { PostMeta } from "@/types";

const PAGE_SIZE = 10;

const SKELETON_ROWS = Array.from(
  { length: PAGE_SIZE },
  (_, index) => `row-${index}`,
);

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

export async function PostIndex({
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
  const isLatestPage = cursorStr === undefined || degraded;

  return (
    <>
      {degraded && (
        <p
          className="mb-7 border-link border-l-2 pl-3 text-callout text-ink-secondary"
          role="status"
        >
          这一页的地址已经失效，已经从最新一篇重新开始。
        </p>
      )}

      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-[3px] w-px bg-separator"
        />
        <div className="space-y-10">
          {groups.map(([year, posts], groupIndex) => {
            const headingId = `year-${year}`;

            return (
              <section key={year} aria-labelledby={headingId}>
                <h3
                  className="relative sticky top-(--header-h) z-10 flex items-center gap-3 bg-canvas py-3 pl-6 font-medium text-caption text-ink-secondary tabular-nums tracking-[0.08em]"
                  id={headingId}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-[3px] size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-4 ring-canvas"
                  />
                  {year}
                </h3>
                <ol>
                  {posts.map((post, index) => (
                    <PostEntry
                      featured={isLatestPage && groupIndex === 0 && index === 0}
                      key={post.slug}
                      post={post}
                    />
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>

      <Pagination
        currentCursor={degraded ? undefined : cursorStr}
        hasMore={data.hasMore}
        nextCursor={data.nextCursor}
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

function PostEntry({ post, featured }: { post: PostMeta; featured: boolean }) {
  const dateLabel = formatDate(post.date, "YYYY 年 M 月 D 日");
  const dayLabel = formatDate(post.date, "MM.DD") || "—";

  return (
    <li className="group relative pl-6">
      <span
        aria-hidden="true"
        className="absolute top-[2.1rem] left-[3px] size-[5px] -translate-x-1/2 rounded-full border border-separator bg-canvas transition-colors group-focus-within:border-link group-focus-within:bg-link group-hover:border-link group-hover:bg-link"
      />
      <article className="border-separator/80 border-b py-6">
        <div className="grid gap-x-5 gap-y-1 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
          <time
            className="text-caption text-ink-secondary tabular-nums sm:pt-1"
            dateTime={post.date || undefined}
          >
            {dayLabel}
            {dateLabel && <span className="sr-only">（{dateLabel}）</span>}
          </time>
          <div className="min-w-0">
            <h4
              className={
                featured
                  ? "text-balance font-semibold text-ink text-title-2 leading-tight"
                  : "text-balance font-semibold text-ink text-title-3 leading-snug"
              }
            >
              <Link
                className="transition-colors after:absolute after:inset-0 after:content-[''] group-focus-within:text-link group-hover:text-link"
                href={`/post/${post.slug}`}
              >
                {post.title}
              </Link>
              {featured && (
                <span className="ml-2 inline-flex items-center gap-1 align-middle font-medium text-caption text-link">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-link"
                  />
                  最新
                </span>
              )}
            </h4>
            {post.excerpt && (
              <p
                className={
                  featured
                    ? "mt-3 line-clamp-3 text-body text-ink-secondary leading-relaxed"
                    : "mt-2 line-clamp-2 text-callout text-ink-secondary leading-relaxed"
                }
              >
                {post.excerpt}
              </p>
            )}
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-secondary">
              {post.category.name && <Category category={post.category} />}
              {post.tags.length > 0 && (
                <>
                  {post.category.name && <span aria-hidden="true">·</span>}
                  <Tags tags={post.tags} />
                </>
              )}
            </p>
          </div>
        </div>
      </article>
    </li>
  );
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
    "inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-separator px-5 text-callout text-ink transition-colors hover:border-link hover:text-link-hover sm:flex-none";

  // 完整链条：来路（trail）+ 本页游标。第 1 页链条为空。
  const chain = currentCursor ? [...trail, currentCursor] : trail;
  // 上一页 = 链条去掉末项；链条已空说明本页就是第 2 页，回首页
  const prevHref = buildHref(chain.slice(0, -1));
  // 下一页 = 链条接上下一个游标。这里必须接 `nextCursor`：接 `currentCursor`
  // 会让第 1 页的「下一页」指回自己（链条为空时 buildHref 返回 "/"）。
  const nextHref = nextCursor ? buildHref([...chain, nextCursor]) : null;

  return (
    <div className="mt-10 border-separator border-t pt-6">
      {!hasMore && (
        <p className="mb-5 text-callout text-ink-secondary">
          已经读到最早一篇。可以再去
          <Link
            className="mx-1 text-link underline underline-offset-2 transition-colors hover:text-link-hover"
            href="/friends"
          >
            朋友们的博客
          </Link>
          逛逛。
        </p>
      )}
      {(currentCursor || nextHref) && (
        <nav aria-label="文章分页" className="flex flex-wrap gap-3">
          {currentCursor && (
            // 默认（无 JS / 预取关闭）就是普通文档导航，不依赖 history.back()
            <Link className={buttonClass} href={prevHref} rel="prev">
              ← 上一页
            </Link>
          )}
          {nextHref && (
            <Link
              className={`${buttonClass} sm:ml-auto`}
              href={nextHref}
              rel="next"
            >
              下一页 →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border-separator border-t py-16">
      <p className="font-semibold text-ink text-title-3">文章还在路上</p>
      <p className="mt-2 max-w-md text-callout text-ink-secondary">
        这里暂时没有可读的内容。可以先去
        <Link
          className="mx-1 text-link underline underline-offset-2 transition-colors hover:text-link-hover"
          href="/friends"
        >
          朋友们的博客
        </Link>
        逛逛。
      </p>
    </div>
  );
}

/**
 * 加载骨架只占文章条目区，静态刊头与索引入口始终可用。
 * 行数与真实列表一致，标题/摘要的占位高度也按条目版式设置，避免内容到位时跳动。
 */
export function PostIndexSkeleton() {
  return (
    <output
      aria-busy="true"
      aria-live="polite"
      className="relative block motion-safe:animate-pulse"
    >
      <span className="sr-only">正在加载文章列表</span>
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-[3px] w-px bg-separator"
      />
      <div className="pl-6">
        <div className="skeleton-bar h-3 w-12" />
      </div>
      <ul className="mt-3 pl-6">
        {SKELETON_ROWS.map((key, index) => (
          <li className="border-separator/80 border-b py-6" key={key}>
            <div className="grid gap-x-5 gap-y-1 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
              <div className="skeleton-bar h-3 w-12 sm:mt-1" />
              <div>
                <div
                  className={
                    index === 0
                      ? "skeleton-bar h-6 w-3/4"
                      : "skeleton-bar h-5 w-2/3"
                  }
                />
                <div className="skeleton-bar mt-3 h-3 w-full" />
                <div className="skeleton-bar mt-2 h-3 w-4/5" />
                <div className="skeleton-bar mt-3 h-3 w-1/3" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </output>
  );
}
