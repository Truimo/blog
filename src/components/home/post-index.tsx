import type { Route } from "next";
import Link from "next/link";
import { IntentPrefetchLink } from "@/components/client/intent-prefetch-link";
import { getPosts } from "@/lib/notion";
import { formatDate } from "@/lib/time";
import type { PostMeta } from "@/types";

const PAGE_SIZE = 12;

const SKELETON_ROWS = Array.from(
  { length: PAGE_SIZE },
  (_, index) => `row-${index}`,
);

const TRAIL_SEPARATOR = ",";
const MAX_TRAIL_DEPTH = 50;
const CURSOR_PATTERN =
  /^[0-9a-f]{32}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function normalizeCursor(
  raw: string | string[] | undefined,
): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return undefined;
  return trimmed;
}

function parseTrail(raw: string | string[] | undefined): string[] {
  if (typeof raw !== "string" || raw === "") return [];
  return raw
    .split(TRAIL_SEPARATOR)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => CURSOR_PATTERN.test(item))
    .slice(-MAX_TRAIL_DEPTH);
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

/**
 * 只在明确的游标错误上回退到第一页；真正的内容或网络故障继续抛错。
 * 判定由 `getPosts` 在缓存边界内完成，调用方不再吞掉 5xx。
 */
async function loadPosts(cursor: string | undefined): Promise<
  Awaited<ReturnType<typeof getPosts>> & {
    degraded: boolean;
  }
> {
  if (!cursor) {
    return { ...(await getPosts({ pageSize: PAGE_SIZE })), degraded: false };
  }
  if (!CURSOR_PATTERN.test(cursor)) {
    return { ...(await getPosts({ pageSize: PAGE_SIZE })), degraded: true };
  }

  const page = await getPosts({ pageSize: PAGE_SIZE, cursor });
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

function postHref(post: PostMeta): Route {
  return `/post/${post.slug}` as Route;
}

function sortByDate(posts: PostMeta[]) {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

export async function PostIndex({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { cursor, trail } = await searchParams;
  const cursorStr = normalizeCursor(cursor);
  const trailList = parseTrail(trail);

  const data = await loadPosts(cursorStr);
  const degraded = cursorStr !== undefined && data.degraded;
  const isFirstPage = !cursorStr || degraded;

  if (data.posts.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">文章还在路上</p>
        <p className="empty-state__body">
          这里暂时没有可读的内容。可以先去
          <Link href="/friends">朋友们的博客</Link>
          逛逛。
        </p>
      </div>
    );
  }

  const groups = groupByYear(sortByDate(data.posts));

  return (
    <>
      {degraded && (
        <p className="archive-notice" role="status">
          这一页的地址已经失效，已经从最新一篇重新开始。
        </p>
      )}

      <div className="post-groups">
        {groups.map(([year, posts], groupIndex) => (
          <section
            aria-labelledby={`year-${year}`}
            className="year-group"
            key={year}
          >
            <h3 className="year-group__label" id={`year-${year}`}>
              <span className="year-group__year">{year}</span>
              <span className="year-group__rule" aria-hidden="true" />
            </h3>
            <ol className="post-list">
              {posts.map((post, index) => (
                <PostRow
                  featured={isFirstPage && groupIndex === 0 && index === 0}
                  key={post.id}
                  post={post}
                />
              ))}
            </ol>
          </section>
        ))}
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

function PostRow({ post, featured }: { post: PostMeta; featured: boolean }) {
  const dateLabel = formatDate(post.date, "YYYY.MM.DD") || "未知日期";
  const category = post.category.name;
  const tags = post.tags.map((tag) => tag.name);

  return (
    <li className="post-row">
      <article className="post-row__item" data-featured={featured || undefined}>
        <div className="post-row__body">
          <h4 className="post-row__title">
            <IntentPrefetchLink
              className="post-row__title-link"
              eager={featured}
              href={postHref(post)}
            >
              {post.title}
            </IntentPrefetchLink>
          </h4>
          {post.excerpt && <p className="post-row__excerpt">{post.excerpt}</p>}
          <p className="post-row__meta">
            <time dateTime={post.date || undefined}>{dateLabel}</time>
            {category && <span className="post-row__category">{category}</span>}
            {tags.length > 0 && (
              <span className="post-row__tags">{tags.join("、")}</span>
            )}
          </p>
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
  const chain = currentCursor ? [...trail, currentCursor] : [];
  const prevHref = buildHref(chain.slice(0, -1));
  const nextHref =
    hasMore && nextCursor ? buildHref([...chain, nextCursor]) : null;

  return (
    <div className="archive__footer">
      {!hasMore && <p className="archive__end-note">已经读到最早一篇。</p>}
      {(currentCursor || nextHref) && (
        <nav aria-label="文章分页" className="pagination">
          {currentCursor ? (
            <IntentPrefetchLink
              className="pagination__link"
              href={prevHref}
              rel="prev"
            >
              <span aria-hidden="true" className="pagination__arrow">
                ←
              </span>
              较新文章
            </IntentPrefetchLink>
          ) : (
            <span />
          )}
          {nextHref && (
            <IntentPrefetchLink
              className="pagination__link"
              href={nextHref}
              rel="next"
            >
              更早文章
              <span aria-hidden="true" className="pagination__arrow">
                →
              </span>
            </IntentPrefetchLink>
          )}
        </nav>
      )}
    </div>
  );
}

export function PostIndexSkeleton() {
  return (
    <output aria-busy="true" aria-live="polite" className="post-groups">
      <span className="sr-only">正在加载文章列表</span>
      <div className="year-group">
        <div className="year-group__label">
          <div className="skeleton-bar h-3 w-12" />
        </div>
        <ol className="post-list">
          {SKELETON_ROWS.map((key) => (
            <li className="post-row" key={key}>
              <div className="post-row__item">
                <div className="post-row__body">
                  <div className="skeleton-bar h-5 w-2/3" />
                  <div className="skeleton-bar h-4 w-full" />
                  <div className="skeleton-bar h-4 w-5/6" />
                  <div className="skeleton-bar h-3 w-1/3" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </output>
  );
}
