import { ARTICLE_COLUMN_CLASS } from "@/components/article/article-layout";
import { TitleText } from "@/components/article/title-text";
import { formatDate } from "@/lib/time";
import { clsxm } from "@/lib/utils";
import type { PostMeta } from "@/types";

export function ArticleHeader({
  post,
  minutes,
  titleId = "post-title",
  titleClassName = "text-display",
}: {
  post: PostMeta;
  minutes: number;
  titleId?: string;
  titleClassName?: string;
}) {
  const date = formatDate(post.date, "YYYY.MM.DD");

  return (
    <header className={clsxm(ARTICLE_COLUMN_CLASS)}>
      <div className="flex flex-wrap items-center gap-2 text-[0.75rem] text-ink-tertiary">
        <span>文章</span>
        {post.category.name && (
          <>
            <span aria-hidden="true" className="text-separator-strong">
              /
            </span>
            <span className="font-medium text-accent">
              {post.category.name}
            </span>
          </>
        )}
      </div>

      <h1
        className={clsxm(
          "mt-5 max-w-[38rem] text-pretty font-bold text-ink leading-[1.14] [overflow-wrap:anywhere]",
          titleClassName,
        )}
        id={titleId}
      >
        <TitleText text={post.title} />
      </h1>

      {post.excerpt.length > 0 && (
        <p className="mt-5 max-w-[36rem] break-words text-pretty text-[1.0625rem] text-ink-secondary leading-[1.75]">
          {post.excerpt}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-2.5">
        {date && (
          <time
            className="font-mono text-[0.75rem] text-ink-tertiary tabular-nums"
            dateTime={post.date}
          >
            {date}
          </time>
        )}
        <span aria-hidden="true" className="text-separator-strong">
          /
        </span>
        <span className="rounded-full bg-surface px-2.5 py-1 font-mono text-[0.6875rem] text-ink-tertiary tabular-nums">
          {minutes} 分钟阅读
        </span>
        {post.tags.length > 0 && (
          <span className="min-w-0 truncate font-mono text-[0.75rem] text-ink-tertiary">
            <span className="sr-only">标签：</span>
            {post.tags.map((tag) => tag.name).join(" · ")}
          </span>
        )}
      </div>
    </header>
  );
}
