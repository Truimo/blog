import type { TocItem } from "@/components/notion/outline";
import { clsxm } from "@/lib/utils";
/**
 * 手机/平板没有右侧页边，目录改为正文顶部的可折叠入口。
 * 宽屏也沿用同一个折叠入口：文章目录只服务导航，不占用阅读视线。
 */
export function ArticleTocMobile({ items }: { items: TocItem[] }) {
  /* 两节以内的短文不需要目录，直接把正文还给读者。 */
  if (items.length < 3) return null;

  return (
    <details className="article-toc-mobile group/toc print:hidden">
      <summary>
        <span>目录</span>
        <span className="flex items-center gap-2 text-[0.75rem] text-ink-tertiary">
          <span
            aria-hidden="true"
            className="text-[0.625rem] transition-transform group-open/toc:rotate-90 motion-reduce:transition-none"
          >
            ▶
          </span>
        </span>
      </summary>
      <ol className="article-toc-mobile__list">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={clsxm(
                "article-toc-mobile__link",
                item.level === 3 && "pl-4",
              )}
              href={`#${item.id}`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
