import type { ReactNode } from "react";
import { clsxm } from "@/lib/utils";

/** 阅读列与全局 --reading-width 对齐；正文自身再用 .article-body 的 68ch 收口。 */
export const ARTICLE_COLUMN_CLASS = "mx-auto w-full max-w-[42rem]";

/**
 * 头尾共用同一块预留高度。骨架和真实头都从这里取，避免灰条换来换去时 CLS。
 * 17rem 大致覆盖“分类 + 两行标题 + 摘要 + 元信息”的最小高度。
 */
export const ARTICLE_HEADER_FRAME_CLASS = "min-h-[17.5rem] md:min-h-[19rem]";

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
        "relative w-full",
        /*
         * 正文列必须继续对齐全站内容列。桌面端只让第二列悬挂到右侧页边，
         * 不把整个容器加宽后再居中——那会把标题和正文一起往左推。
         * 容器保持左对齐并延伸到目录宽度；页边目录溢出内容列，但不居中整块。
         */
        "xl:grid xl:w-[57rem] xl:max-w-none xl:grid-cols-[42rem_minmax(0,1fr)] xl:gap-x-12",
      )}
    >
      <div className="min-w-0">{children}</div>
      <div className="hidden min-w-0 xl:block">{toc}</div>
    </div>
  );
}
