import type { ReactNode } from "react";
import { clsxm } from "@/lib/utils";

/** 阅读列与全局 --reading-width 对齐，标题、正文与页脚共用。 */
export const ARTICLE_COLUMN_CLASS = "article-column";

/**
 * 文章页采用「题名页 + 正文列」的上下结构。
 * 宽屏时目录落在页边，不挤进阅读视线；窄屏时收进正文顶部的折叠索引。
 */
export function ArticleFrame({ children }: { children: ReactNode }) {
  return <div className={clsxm("article-frame")}>{children}</div>;
}
