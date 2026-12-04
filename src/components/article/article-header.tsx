import { TitleText } from "@/components/article/title-text";
import { formatDate } from "@/lib/time";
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
  const date = formatDate(post.date, "YYYY-MM-DD");

  return (
    <header className="article-title">
      {post.category.name && (
        <p className="article-title__kicker">{post.category.name}</p>
      )}
      <h1 className="article-title__heading" id={titleId}>
        <TitleText text={post.title} />
      </h1>

      {post.excerpt.length > 0 && (
        <p className="article-title__excerpt break-words">{post.excerpt}</p>
      )}

      <div className="article-title__meta">
        <p className="article-title__byline">
          {date && <time dateTime={post.date}>{date}</time>}
          <span>{minutes} 分钟阅读</span>
        </p>
        {post.tags.length > 0 && (
          <p className="article-title__tags">
            <span className="sr-only">标签：</span>
            {post.tags.map((tag) => tag.name).join("、")}
          </p>
        )}
      </div>
    </header>
  );
}
