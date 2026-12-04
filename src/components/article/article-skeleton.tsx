import {
  ARTICLE_COLUMN_CLASS,
  ARTICLE_HEADER_FRAME_CLASS,
  ArticleFrame,
} from "@/components/article/article-layout";
import { clsxm } from "@/lib/utils";

const lineWidths = ["w-full", "w-[94%]", "w-[88%]", "w-[72%]", "w-[46%]"];

/**
 * 和真实文章头共用列宽、边框与最小高度。
 * 只画文章结构所需的几行占位，不铺整页灰条。
 */
export function ArticleSkeleton() {
  return (
    <ArticleFrame>
      <output className="block" aria-busy="true" aria-live="polite">
        <span className="sr-only">正在加载文章</span>
        <header
          className={clsxm(
            ARTICLE_COLUMN_CLASS,
            ARTICLE_HEADER_FRAME_CLASS,
            "article-header border-separator border-b pb-7",
          )}
        >
          <div
            className="h-3 w-28 rounded-sm bg-separator/45"
            aria-hidden="true"
          />
          <div className="mt-6 space-y-3" aria-hidden="true">
            <div className="h-9 w-[88%] rounded-sm bg-separator/45 md:h-11" />
            <div className="h-9 w-[64%] rounded-sm bg-separator/45 md:h-11" />
          </div>
          <div className="mt-6 space-y-2.5" aria-hidden="true">
            <div className="h-3.5 w-full rounded-sm bg-separator/30" />
            <div className="h-3.5 w-[76%] rounded-sm bg-separator/30" />
          </div>
          <div
            className="mt-8 flex items-center gap-4 border-separator border-t pt-3.5"
            aria-hidden="true"
          >
            <div className="h-3 w-24 rounded-sm bg-separator/30" />
            <div className="h-3 w-16 rounded-sm bg-separator/25" />
          </div>
        </header>

        <div
          className={clsxm(ARTICLE_COLUMN_CLASS, "article-body min-h-[52vh]")}
          aria-hidden="true"
        >
          <div className="space-y-3.5">
            {lineWidths.map((width) => (
              <div
                key={width}
                className={clsxm("h-3.5 rounded-sm bg-separator/25", width)}
              />
            ))}
          </div>
        </div>
      </output>
    </ArticleFrame>
  );
}
