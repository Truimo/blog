import "server-only";
import crypto from "node:crypto";
import process from "node:process";
import {
  APIErrorCode,
  Client,
  collectPaginatedAPI,
  isFullBlock,
  isFullPage,
} from "@notionhq/client";
import type {
  GetBlockResponse,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import { Redis } from "@upstash/redis";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import type { Block, PostMeta, PostQuery, PostsResponse } from "@/types";

const { NOTION_KEY = "", NOTION_DATABASE_ID = "" } = process.env;

// Notion dataSources.query 游标为不透明令牌（如 `s:<uuid>:<uuid>` 或纯 UUID），保留原始大小写仅限制字符集与长度
const NOTION_CURSOR_PATTERN = /^[A-Za-z0-9:_-]{1,256}$/;
const MAX_SLUG_LENGTH = 128;
const INVALID_SLUG_CHARS = /[\s./\\?&#%<>:"'`|{}]/;
const MAX_CONCURRENT_NOTION_FETCHES = 6;
const NOTION_FETCH_TIMEOUT_MS = 10000;

interface CachedHttpResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
}

const DEFAULT_CATEGORY: PostMeta["category"] = {
  name: "默认分类",
  color: "default",
};

const BASE_FILTER = [
  {
    property: "Status",
    type: "select" as const,
    select: { equals: "publish" },
  },
  {
    property: "Type",
    type: "select" as const,
    select: { equals: "post" },
  },
];

const createSHA256Hash = (input: string): string => {
  return crypto.createHash("sha256").update(input).digest("hex");
};

function createRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

const redis = createRedis();

let activeNotionFetches = 0;
const fetchWaitQueue: (() => void)[] = [];

async function withConcurrencyLimit<T>(task: () => Promise<T>): Promise<T> {
  if (activeNotionFetches >= MAX_CONCURRENT_NOTION_FETCHES) {
    await new Promise<void>((resolve) => {
      fetchWaitQueue.push(resolve);
    });
  }
  activeNotionFetches++;
  try {
    return await task();
  } finally {
    activeNotionFetches--;
    const next = fetchWaitQueue.shift();
    if (next) next();
  }
}

function isCacheableNotionRequest(method: string, rawUrl: string): boolean {
  try {
    const pathname = new URL(rawUrl).pathname;
    if (method === "GET") {
      // 单块检索返回会过期的签名文件 URL，不进入 1 小时 Redis 缓存
      return !/\/v1\/blocks\/[^/?]+$/.test(pathname);
    }
    if (method === "POST") {
      // 数据源只读查询（POST /v1/data_sources/:id/query）同样缓存到 Redis
      return /\/v1\/data_sources\/[^/?]+\/query$/.test(pathname);
    }
    return false;
  } catch {
    return false;
  }
}

const inFlightNotionCache = new Map<string, Promise<CachedHttpResponse>>();

function toHttpResponse(entry: CachedHttpResponse): Response {
  return new Response(entry.body, {
    status: entry.status,
    statusText: entry.statusText,
    headers: entry.headers,
  });
}

async function fetchWithTimeout(
  url: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
): Promise<Response> {
  const timeoutSignal = AbortSignal.timeout(NOTION_FETCH_TIMEOUT_MS);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;
  return withConcurrencyLimit(() => fetch(url, { ...init, signal }));
}

const notion = new Client({
  auth: NOTION_KEY,
  fetch: async (url, init) => {
    const method = (init?.method ?? "GET").toUpperCase();
    const rawUrl = String(url);

    if (redis && isCacheableNotionRequest(method, rawUrl)) {
      const serializedBody = typeof init?.body === "string" ? init.body : "";
      const key = createSHA256Hash(`${method}:${rawUrl}:${serializedBody}`);

      try {
        const cached = await redis.get<CachedHttpResponse>(key);
        if (cached !== null) {
          return toHttpResponse(cached);
        }
      } catch (err) {
        console.warn(
          "[notion] Redis read error, falling back to direct fetch:",
          err,
        );
      }

      const existing = inFlightNotionCache.get(key);
      if (existing) {
        return toHttpResponse(await existing);
      }

      const requestPromise = (async (): Promise<CachedHttpResponse> => {
        const response = await fetchWithTimeout(url, init);
        const body = await response.text();
        const contentType = response.headers.get("content-type");
        const entry: CachedHttpResponse = {
          status: response.status,
          statusText: response.statusText,
          headers: contentType ? { "content-type": contentType } : {},
          body,
        };

        if (response.ok) {
          try {
            await redis.set(key, entry, { ex: 3600 });
          } catch (err) {
            console.warn("[notion] Redis write error:", err);
          }
        }
        return entry;
      })();

      inFlightNotionCache.set(key, requestPromise);
      try {
        return toHttpResponse(await requestPromise);
      } finally {
        inFlightNotionCache.delete(key);
      }
    }

    return fetchWithTimeout(url, init);
  },
});

const databaseId = NOTION_DATABASE_ID;

const getRichTextPlainText = (rich_text: RichTextItemResponse[]): string => {
  return rich_text.map((item) => item.plain_text).join("");
};

const getPageMeta = (page: PageObjectResponse): PostMeta => {
  const properties = page.properties;
  const category =
    properties.Category?.type === "select" && properties.Category.select
      ? {
          name: properties.Category.select.name,
          color: properties.Category.select.color,
        }
      : DEFAULT_CATEGORY;

  return {
    id: page.id,
    slug:
      properties.Slug?.type === "rich_text"
        ? getRichTextPlainText(properties.Slug.rich_text)
        : "",
    title:
      properties.Title?.type === "title"
        ? getRichTextPlainText(properties.Title.title)
        : "",
    date:
      properties.Date?.type === "date" &&
      typeof properties.Date.date?.start === "string"
        ? properties.Date.date.start
        : "",
    excerpt:
      properties.Excerpt?.type === "rich_text"
        ? getRichTextPlainText(properties.Excerpt.rich_text)
        : "",
    cover:
      properties.Cover?.type === "rich_text"
        ? getRichTextPlainText(properties.Cover.rich_text)
        : "",
    tags:
      properties.Tags?.type === "multi_select"
        ? properties.Tags.multi_select.map((tag) => ({
            name: tag.name,
            color: tag.color,
          }))
        : [],
    category,
  };
};

export const getPosts = async (
  query: PostQuery = { pageSize: 10 },
): Promise<PostsResponse> => {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const normalizedCursor = query.cursor?.trim();
  if (
    normalizedCursor !== undefined &&
    !NOTION_CURSOR_PATTERN.test(normalizedCursor)
  ) {
    return {
      posts: [],
      nextCursor: null,
      hasMore: false,
      invalidCursor: true,
    };
  }

  try {
    const response = await notion.dataSources.query({
      data_source_id: databaseId,
      filter: { and: BASE_FILTER },
      sorts: [{ property: "Date", direction: "descending" }],
      page_size: query.pageSize,
      start_cursor: normalizedCursor,
    });

    const posts =
      response.object === "list"
        ? response.results.filter(isFullPage).map(getPageMeta)
        : [];

    return {
      posts,
      nextCursor: response.next_cursor,
      hasMore: response.has_more,
    };
  } catch (error) {
    /*
     * 「这个游标不合法」与「Notion 这次挂了」必须分开：前者降级回第一页并提示，
     * 后者抛出去进错误页。判定只能在这里做——跨过 `'use cache'` 边界后，
     * 原始错误会被换成只带 digest 的通用 `Error`（生产构建还会隐去 message），
     * 调用方拿到的对象里已经没有任何 Notion 信息。
     */
    if (isInvalidCursorError(error)) {
      return {
        posts: [],
        nextCursor: null,
        hasMore: false,
        invalidCursor: true,
      };
    }
    throw error;
  }
};

function isNotionErrorCode(error: unknown, ...codes: APIErrorCode[]): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" && (codes as string[]).includes(code);
}

/**
 * Notion 对畸形游标回 `validation_error`（HTTP 400）。
 *
 * 按字段判，不靠 `instanceof APIResponseError`，也不用 SDK 自带的 `isAPIResponseError`——
 * 两者都依赖类身份（后者内部仍是 `instanceof NotionClientErrorBase`），而 Turbopack 打包后
 * 本模块引到的类与 SDK 内部抛错用的类不是同一个实例，两个守卫都会静默返回假。
 */
function isInvalidCursorError(error: unknown): boolean {
  return isNotionErrorCode(error, APIErrorCode.ValidationError);
}

const getPostCached = async (slug: string): Promise<PostMeta | null> => {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post-${slug}`);

  const response = await notion.dataSources.query({
    data_source_id: databaseId,
    filter: {
      and: [
        ...BASE_FILTER,
        {
          property: "Slug",
          type: "rich_text" as const,
          rich_text: { equals: slug },
        },
      ],
    },
    page_size: 1,
  });

  if (response.object !== "list") return null;
  const page = response.results.find(isFullPage);
  return page ? getPageMeta(page) : null;
};

function isValidPostSlug(slug: string): boolean {
  return (
    slug.length > 0 &&
    slug.length <= MAX_SLUG_LENGTH &&
    !INVALID_SLUG_CHARS.test(slug)
  );
}

/**
 * 先拦截扫描器畸形路径（如 `.env`、`wp-login.php`），避免污染缓存与消耗 Notion API 配额；
 * 同时用 React.cache 复用单次请求中 generateMetadata 与 PostContent 的同参读取。
 */
export const getPost = cache(async (slug: string): Promise<PostMeta | null> => {
  if (!isValidPostSlug(slug)) return null;
  return getPostCached(slug);
});

export const getAllPosts = async (): Promise<PostMeta[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const posts: PostMeta[] = [];
  let cursor: string | null | undefined;
  let hasMore = true;
  while (hasMore) {
    const response = await getPosts({
      pageSize: 100,
      cursor: cursor ?? undefined,
    });
    for (const post of response.posts) {
      if (post.slug) posts.push(post);
    }
    hasMore = response.hasMore;
    cursor = response.nextCursor;
  }
  return posts;
};

export const getPostSlugs = async (): Promise<string[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const posts = await getAllPosts();
  return posts.map((post) => post.slug);
};

async function fetchBlocks(id: string): Promise<Block[]> {
  const res = await collectPaginatedAPI(notion.blocks.children.list, {
    block_id: id,
  });

  return Promise.all(
    res.filter(isFullBlock).map(async (block) => {
      if (block.has_children) {
        const children = await fetchBlocks(block.id);
        return { ...block, has_children: true as const, children };
      }
      return { ...block, has_children: false as const, children: null };
    }),
  );
}

export const getPage = async (id: string): Promise<Block[]> => {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `page-${id}`);

  return fetchBlocks(id);
};

export const getBlockObject = async (
  blockId: string,
): Promise<GetBlockResponse | null> => {
  "use cache";
  // Notion 的文件 URL 会过期；文件代理必须在签名失效前重新取块。
  cacheLife("minutes");

  try {
    return await notion.blocks.retrieve({ block_id: blockId });
  } catch (error) {
    // 跨过 `'use cache'` 边界后错误码会丢失，404/400 需在缓存边界内降级为 null。
    if (
      isNotionErrorCode(
        error,
        APIErrorCode.ObjectNotFound,
        APIErrorCode.ValidationError,
      )
    ) {
      return null;
    }
    throw error;
  }
};
