import type { Route } from "next";
import Link from "next/link";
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
          className="mt-6 rounded-[0.75rem] bg-accent-soft px-4 py-3 text-callout text-ink-secondary"
          role="status"
        >
          这一页的地址已经失效，已经从最新一篇重新开始。
        </p>
      )}

      <div className="mt-6 space-y-10">
        {groups.map(([year, posts], groupIndex) => {
          const headingId = `year-${year}`;

          return (
            <section
              aria-labelledby={headingId}
              className="grid gap-5 md:grid-cols-[4.5rem_minmax(0,1fr)] md:gap-x-10"
              key={year}
            >
              <h3
                className="font-mono text-[0.6875rem] font-medium text-ink-tertiary tabular-nums tracking-[0.12em] md:pt-2"
                id={headingId}
              >
                {year}
              </h3>
              <ol className="min-w-0 space-y-3">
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
  const dateLabel =
    formatDate(post.date, "YYYY [年] M [月] D [日]") || "未注明日期";
  const dayLabel = formatDate(post.date, "MM 月 DD 日") || "—";
  const meta = [...(post.category.name ? [post.category.name] : [])];

  return (
    <li className="group relative">
      <article
        className={
          featured
            ? "rounded-[0.875rem] border border-separator bg-surface-raised p-6 shadow-[0_1px_2px_rgb(24_24_23_/_4%),_0_8px_24px_rgb(24_24_23_/_4%)] transition-[border-color,box-shadow,transform] duration-200 sm:p-8"
            : "rounded-[0.75rem] px-4 py-4 transition-colors duration-150 hover:bg-surface sm:px-5 sm:py-5"
        }
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[0.75rem] text-ink-tertiary">
          <time dateTime={post.date || undefined}>{dayLabel}</time>
          <span aria-hidden="true" className="text-separator-strong">
            /
          </span>
          <span>{featured ? "置顶" : "文章"}</span>
          <span className="sr-only">（{dateLabel}）</span>
          {meta.length > 0 && (
            <>
              <span aria-hidden="true" className="text-separator-strong">
                /
              </span>
              <span className="min-w-0 truncate">
                {meta.map((item) => item).join(" · ")}
              </span>
            </>
          )}
        </div>

        <h4
          className={
            featured
              ? "mt-3 max-w-[44rem] text-balance font-semibold text-[1.625rem] text-ink leading-[1.25] tracking-[-0.035em] sm:text-[1.875rem]"
              : "mt-2 max-w-[46rem] text-balance font-semibold text-[1.125rem] text-ink leading-[1.45] tracking-[-0.02em]"
          }
        >
          <Link
            className="transition-colors after:absolute after:inset-0 after:content-[''] group-focus-within:text-link-hover group-hover:text-link-hover"
            href={`/post/${post.slug}`}
          >
            {post.title}
          </Link>
        </h4>

        {post.excerpt && (
          <p
            className={
              featured
                ? "mt-3 max-w-[42rem] text-pretty text-[0.9375rem] text-ink-secondary leading-[1.75] line-clamp-3"
                : "mt-1.5 max-w-[42rem] text-pretty text-[0.875rem] text-ink-secondary leading-[1.65] line-clamp-1"
            }
          >
            {post.excerpt}
          </p>
        )}

        {featured && (
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[0.6875rem] font-medium text-accent">
            阅读全文
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        )}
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
  const linkClass =
    "inline-flex min-h-10 items-center rounded-[0.5rem] border border-separator bg-surface-raised px-4 text-caption font-medium text-ink-secondary transition-colors hover:border-separator-strong hover:text-ink";

  // 完整链条：来路（trail）+ 本页游标。第 1 页链条为空。
  const chain = currentCursor ? [...trail, currentCursor] : trail;
  // 上一页 = 链条去掉末项；链条已空说明本页就是第 2 页，回首页
  const prevHref = buildHref(chain.slice(0, -1));
  // 下一页 = 链条接上下一个游标。这里必须接 `nextCursor`：接 `currentCursor`
  // 会让第 1 页的「下一页」指回自己（链条为空时 buildHref 返回 "/"）。
  const nextHref = nextCursor ? buildHref([...chain, nextCursor]) : null;

  return (
    <div className="mt-12">
      {!hasMore && (
        <p className="mb-4 text-center text-caption text-ink-secondary">
          已经读到最早一篇。可以再去
          <Link
            className="mx-1 text-ink underline decoration-separator-strong underline-offset-4 transition-colors hover:text-link-hover"
            href="/friends"
          >
            朋友们的博客
          </Link>
          逛逛。
        </p>
      )}
      {(currentCursor || nextHref) && (
        <nav
          aria-label="文章分页"
          className="flex items-center justify-between gap-6"
        >
          {currentCursor ? (
            <Link className={linkClass} href={prevHref} rel="prev">
              ← 上一页
            </Link>
          ) : (
            <span />
          )}
          {nextHref && (
            <Link className={linkClass} href={nextHref} rel="next">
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
    <div className="mt-6 rounded-[0.875rem] border border-separator bg-surface-raised px-6 py-14 text-center">
      <p className="font-semibold text-[1.125rem] text-ink">文章还在路上</p>
      <p className="mx-auto mt-2 max-w-md text-callout text-ink-secondary">
        这里暂时没有可读的内容。可以先去
        <Link
          className="mx-1 text-ink underline decoration-separator-strong underline-offset-4 transition-colors hover:text-link-hover"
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
      className="mt-6 block motion-safe:animate-pulse"
    >
      <span className="sr-only">正在加载文章列表</span>
      <div className="grid gap-5 md:grid-cols-[4.5rem_minmax(0,1fr)] md:gap-x-10">
        <div className="skeleton-bar mt-2 h-3 w-10" />
        <ul className="space-y-3">
          {SKELETON_ROWS.map((key, index) => (
            <li
              key={key}
              className={
                index === 0
                  ? "rounded-[0.875rem] border border-separator bg-surface-raised p-6 sm:p-8"
                  : "rounded-[0.75rem] px-4 py-4 sm:px-5 sm:py-5"
              }
            >
              <div className="skeleton-bar h-3 w-32" />
              <div
                className={
                  index === 0
                    ? "skeleton-bar mt-4 h-8 w-3/4"
                    : "skeleton-bar mt-3 h-5 w-2/3"
                }
              />
              <div className="skeleton-bar mt-3 h-3 w-full max-w-[42rem]" />
              <div className="skeleton-bar mt-2 h-3 w-4/5 max-w-[38rem]" />
            </li>
          ))}
        </ul>
      </div>
    </output>
  );
}
