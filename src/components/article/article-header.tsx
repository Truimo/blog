import {
  ARTICLE_COLUMN_CLASS,
  ARTICLE_HEADER_FRAME_CLASS,
} from "@/components/article/article-layout";
import { colorClass } from "@/lib/colors";
import { formatDate } from "@/lib/time";
import { clsxm } from "@/lib/utils";
import type { PostMeta } from "@/types";

export function ArticleHeader({
  post,
  minutes,
  titleId = "post-title",
}: {
  post: PostMeta;
  minutes: number;
  titleId?: string;
}) {
  const date = formatDate(post.date, "YYYY[ 年 ]MM[ 月 ]DD[ 日 ]");

  return (
    <header
      className={clsxm(
        ARTICLE_COLUMN_CLASS,
        ARTICLE_HEADER_FRAME_CLASS,
        "article-header border-separator border-b pb-7",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-caption">
        {post.category.name && (
          <span
            className={clsxm(
              "font-medium",
              colorClass(post.category.color) ?? "text-link",
            )}
          >
            {post.category.name}
          </span>
        )}
        {post.category.name && date && (
          <span className="text-separator" aria-hidden="true">
            /
          </span>
        )}
        {date && (
          <time className="text-ink-secondary" dateTime={post.date}>
            {date}
          </time>
        )}
      </div>

      <h1
        className="mt-5 break-words text-balance font-bold text-display text-ink"
        id={titleId}
      >
        {post.title}
      </h1>

      {post.excerpt.length > 0 && (
        <p className="mt-5 max-w-[34rem] break-words text-pretty text-[1.0625rem] text-ink-secondary leading-[1.75]">
          {post.excerpt}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-separator border-t pt-3.5 text-caption text-ink-secondary">
        <span>
          约 <span className="tabular-nums">{minutes}</span> 分钟阅读
        </span>
        {post.tags.length > 0 && (
          <span className="min-w-0 break-words">
            <span className="sr-only">标签：</span>
            {post.tags.map((tag, index) => (
              <span key={tag.name}>
                {index > 0 && (
                  <span aria-hidden="true" className="mx-1 text-separator">
                    ·
                  </span>
                )}
                {tag.name}
              </span>
            ))}
          </span>
        )}
      </div>
    </header>
  );
}
