import { TitleText } from "@/components/article/title-text";
import { formatDate } from "@/lib/time";
import { clsxm } from "@/lib/utils";
import type { PostMeta } from "@/types";

export function ArticleHeader({
  post,
  minutes,
  titleId = "post-title",
  titleClassName,
}: {
  post: PostMeta;
  minutes: number;
  titleId?: string;
  titleClassName?: string;
}) {
  const date = formatDate(post.date, "YYYY.MM.DD");

  return (
    <header className="article-title">
      <h1
        className={clsxm(
          "article-title__heading text-pretty [overflow-wrap:anywhere]",
          titleClassName,
        )}
        id={titleId}
      >
        <TitleText text={post.title} />
      </h1>

      {post.excerpt.length > 0 && (
        <p className="article-title__excerpt break-words">{post.excerpt}</p>
      )}

      <div className="article-title__meta">
        {date && (
          <time className="tabular-nums" dateTime={post.date}>
            {date}
          </time>
        )}
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">约 {minutes} 分钟</span>
        {post.category.name && (
          <>
            <span aria-hidden="true">·</span>
            <span className="article-title__category">
              {post.category.name}
            </span>
          </>
        )}
        {post.tags.length > 0 && (
          <span className="min-w-0 truncate">
            <span className="sr-only">标签：</span>
            <span aria-hidden="true">· </span>
            {post.tags.map((tag) => tag.name).join(" · ")}
          </span>
        )}
      </div>
    </header>
  );
}
