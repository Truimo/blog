import type { ReactNode } from "react";
import { clsxm } from "@/lib/utils";

/** 阅读列与全局 --reading-width 对齐。 */
export const ARTICLE_COLUMN_CLASS = "w-full max-w-[40rem]";

/**
 * 文章页采用「正文列 + 右侧页边目录」的两栏结构。
 * 左侧仍从全站内容轴开始，整体不额外居中，避免正文被目录推离页头品牌轴。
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
        "relative grid w-full grid-cols-1 gap-x-16",
        "xl:grid-cols-[minmax(0,40rem)_12rem] xl:items-start",
      )}
    >
      <div className="min-w-0">{children}</div>
      <div className="hidden min-w-0 xl:block">{toc}</div>
    </div>
  );
}
