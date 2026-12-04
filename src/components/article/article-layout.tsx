import type { ReactNode } from "react";
import { clsxm } from "@/lib/utils";

/** 阅读列与全局 --reading-width 对齐。 */
export const ARTICLE_COLUMN_CLASS = "w-full max-w-[42rem]";

/**
 * 文章页采用「正文列 + 右侧页边目录」的两栏结构。
 * 桌面端让正文列居中，目录贴右侧栅格；阅读视线落在页面中轴附近。
 */
export function ArticleFrame({
  children,
  toc,
}: {
  children: ReactNode;
  toc?: ReactNode;
}) {
  return (
    <div
      className={clsxm(
        "relative mx-auto grid w-full max-w-[60rem] grid-cols-1 gap-x-16",
        "xl:grid-cols-[minmax(0,42rem)_12rem] xl:items-start",
      )}
    >
      <div className="min-w-0">{children}</div>
      <div className="hidden min-w-0 xl:block">{toc}</div>
    </div>
  );
}
