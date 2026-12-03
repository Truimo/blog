import type {
  BlockObjectResponse,
  PageObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";

export interface Tag {
  name: string;
  color: string;
}

export interface Category {
  name: string;
  color: string;
}

export interface Friend {
  name: string;
  link: string;
  avatar: string;
}

export interface PostMeta {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  cover: string;
  tags: Tag[];
  category: Category;
}

export interface PostsResponse {
  posts: PostMeta[];
  nextCursor: string | null;
  hasMore: boolean;
  /**
   * Notion 认为传入的游标非法（`validation_error`）。
   * 只能由 `getPosts` 自己判定：跨过 `'use cache'` 边界后，错误会被换成只带 digest 的
   * 通用 `Error`（生产构建还会隐去 message），调用方再也分不清「游标坏了」和「服务挂了」。
   */
  invalidCursor?: boolean;
}

export interface PostQuery {
  pageSize: number;
  cursor?: string;
}

export type Block = (
  | {
      has_children: true;
      children: Block[];
    }
  | {
      has_children: false;
      children: null;
    }
) &
  BlockObjectResponse;

export type { PageObjectResponse };
