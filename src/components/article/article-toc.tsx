import type { TocItem } from "@/components/notion/outline";
import { clsxm } from "@/lib/utils";
import { TocList } from "./article-toc-list";
import { MIN_TOC_ITEMS, nestToc } from "./article-toc-utils";

export { ArticleToc } from "./article-toc-rail";

/**
 * 手机/平板没有右侧页边，目录改为正文顶部的可折叠入口。
 * 宽屏由 ArticleToc 承担，避免同一份目录出现两次。
 */
export function ArticleTocMobile({ items }: { items: TocItem[] }) {
  /* 两节以内的短文不需要目录，直接把正文还给读者。 */
  if (items.length < MIN_TOC_ITEMS) return null;
  return (
    <details className="article-toc-mobile group/toc print:hidden">
      <summary>
        <span>目录</span>
        <span className="article-toc-mobile__count">
          {items.length} 节
          <span
            aria-hidden="true"
            className={clsxm(
              "article-toc-mobile__chevron",
              "group-open/toc:rotate-90",
            )}
          >
            ▶
          </span>
        </span>
      </summary>
      <div className="article-toc-mobile__list">
        <TocList nodes={nestToc(items)} variant="mobile" />
      </div>
    </details>
  );
}
