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
      {post.category.name && (
        <p className="font-mono text-label text-accent uppercase tracking-[0.1em]">
          {post.category.name}
        </p>
      )}

      <h1
        className={clsxm(
          "mt-4 max-w-[36rem] text-pretty font-bold text-ink [overflow-wrap:anywhere]",
          titleClassName,
        )}
        id={titleId}
      >
        <TitleText text={post.title} />
      </h1>

      {post.excerpt.length > 0 && (
        <p className="mt-4 max-w-[34rem] break-words text-pretty text-[1.0625rem] text-ink-secondary leading-[1.75]">
          {post.excerpt}
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-caption text-ink-tertiary tabular-nums">
        {date && <time dateTime={post.date}>{date}</time>}
        {date && <span aria-hidden="true">/</span>}
        <span>{minutes} 分钟阅读</span>
        {post.tags.length > 0 && (
          <>
            <span aria-hidden="true">/</span>
            <span className="min-w-0 break-words">
              <span className="sr-only">标签：</span>
              {post.tags.map((tag) => tag.name).join(" · ")}
            </span>
          </>
        )}
      </div>
    </header>
  );
}
