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
   * 只有 Notion 明确判定游标无效时，才退回最新一页并提示地址失效。
   * 5xx、限流与网络错误继续抛出，进入真正的错误页，而不是被伪装成
   * “这一页的地址已经失效”。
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

function postHref(post: PostMeta): Route {
  return `/post/${post.slug}` as Route;
}

export async function LeadPost({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { cursor, trail } = await searchParams;
  const cursorStr = typeof cursor === "string" && cursor ? cursor : undefined;
  const data = await loadPosts(cursorStr);
  const post = data.posts[0];

  if (!post) {
    return (
      <div className="empty-note">
        <p className="empty-note__title">文章还在路上</p>
        <p>这里暂时没有可读的内容，稍后再来看看。</p>
      </div>
    );
  }

  return (
    <article className="lead-post">
      <p className="lead-post__meta">
        <time dateTime={post.date || undefined}>
          {formatDate(post.date, "YYYY.MM.DD") || "未注明日期"}
        </time>
        {post.category.name && (
          <span className="lead-post__category">{post.category.name}</span>
        )}
      </p>
      <h2 className="lead-post__title">
        <Link href={postHref(post)}>{post.title}</Link>
      </h2>
      {post.excerpt && <p className="lead-post__excerpt">{post.excerpt}</p>}
      <Link className="lead-post__more" href={postHref(post)}>
        阅读全文
        <span aria-hidden="true">→</span>
      </Link>
      {cursorStr && trail !== undefined && (
        <Link className="lead-post__back" href={buildHref(parseTrail(trail))}>
          回到最新一篇
        </Link>
      )}
    </article>
  );
}

export async function PostIndex({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const { cursor, trail } = await searchParams;
  const cursorStr = typeof cursor === "string" && cursor ? cursor : undefined;
  const trailList = parseTrail(trail);

  const data = await loadPosts(cursorStr);
  const degraded = cursorStr !== undefined && data.degraded;
  const posts = cursorStr ? data.posts : data.posts.slice(1);

  if (posts.length === 0 && !cursorStr) {
    return null;
  }

  const groups = groupByYear(posts);

  return (
    <>
      {degraded && (
        <p className="archive-notice" role="status">
          这一页的地址已经失效，已经从最新一篇重新开始。
        </p>
      )}

      <div className="archive__groups">
        {groups.map(([year, groupPosts]) => (
          <ArchiveGroup key={year} posts={groupPosts} year={year} />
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

function ArchiveGroup({ year, posts }: { year: string; posts: PostMeta[] }) {
  const headingId = `year-${year}`;

  return (
    <section aria-labelledby={headingId} className="year-group">
      <h3 className="year-group__year" id={headingId}>
        {year}
      </h3>
      <ol className="post-list">
        {posts.map((post) => (
          <PostEntry key={post.slug} post={post} />
        ))}
      </ol>
    </section>
  );
}

function PostEntry({ post }: { post: PostMeta }) {
  const dateLabel = formatDate(post.date, "YYYY.MM.DD") || "未注明日期";

  return (
    <li className="post-entry">
      <Link className="post-entry__link" href={postHref(post)}>
        <span className="post-entry__body">
          <span className="post-entry__title">{post.title}</span>
          {post.excerpt && (
            <span className="post-entry__excerpt">{post.excerpt}</span>
          )}
        </span>
        <time className="post-entry__meta" dateTime={post.date || undefined}>
          {dateLabel}
        </time>
      </Link>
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
  const chain = currentCursor ? [...trail, currentCursor] : trail;
  const prevHref = buildHref(chain.slice(0, -1));
  const nextHref = nextCursor ? buildHref([...chain, nextCursor]) : null;

  return (
    <div className="archive__end">
      {!hasMore && (
        <p className="archive__end-note">
          已经读到最早一篇。也可以去
          <Link href="/friends">朋友们的博客</Link>
          看看。
        </p>
      )}
      {(currentCursor || nextHref) && (
        <nav aria-label="文章分页" className="pagination">
          {currentCursor ? (
            <Link className="pagination__link" href={prevHref} rel="prev">
              <span aria-hidden="true">←</span> 上一页
            </Link>
          ) : (
            <span />
          )}
          {nextHref && (
            <Link className="pagination__link" href={nextHref} rel="next">
              下一页 <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

export function LeadPostSkeleton() {
  return (
    <output
      aria-busy="true"
      aria-live="polite"
      className="lead-post lead-post--skeleton"
    >
      <span className="sr-only">正在加载最新文章</span>
      <div className="skeleton-bar h-3 w-40" />
      <div className="skeleton-bar mt-5 h-9 w-[92%]" />
      <div className="skeleton-bar mt-2.5 h-9 w-[60%]" />
      <div className="skeleton-bar mt-6 h-3.5 w-full max-w-[34rem]" />
      <div className="skeleton-bar mt-2 h-3.5 w-[72%] max-w-[26rem]" />
    </output>
  );
}

export function PostIndexSkeleton() {
  return (
    <output
      aria-busy="true"
      aria-live="polite"
      className="archive__groups motion-safe:animate-pulse"
    >
      <span className="sr-only">正在加载文章列表</span>
      <div className="year-group">
        <div className="skeleton-bar h-3 w-10" />
        <ol className="post-list">
          {SKELETON_ROWS.map((key) => (
            <li className="post-entry" key={key}>
              <div className="post-entry__link">
                <div className="post-entry__body">
                  <div className="skeleton-bar h-4 w-2/3" />
                  <div className="skeleton-bar mt-2.5 h-3 w-full max-w-[32rem]" />
                </div>
                <div className="skeleton-bar h-3 w-16" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </output>
  );
}
