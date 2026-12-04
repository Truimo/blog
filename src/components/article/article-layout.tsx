import type { ReactNode } from "react";
import { clsxm } from "@/lib/utils";

/** 阅读列与全局 --reading-width 对齐，标题、正文与页脚共用。 */
export const ARTICLE_COLUMN_CLASS = "article-column";

/**
 * 文章页采用「正文列 + 右侧目录」的结构。
 * 目录只在真正有余量的宽屏出现；窄屏收进正文顶部的折叠索引。
 */
export function ArticleFrame({
  children,
  toc,
}: {
  children: ReactNode;
  toc?: ReactNode;
}) {
  return (
    <div className={clsxm("article-frame", toc && "article-frame--with-toc")}>
      <div className="article-frame__main">{children}</div>
      {toc && <aside className="article-frame__rail">{toc}</aside>}
    </div>
  );
}
