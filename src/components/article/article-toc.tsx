import type { TocItem } from "@/components/notion/outline";
import { clsxm } from "@/lib/utils";

/**
 * 桌面侧栏目录。服务端渲染，不监听滚动；焦点态本身就是可感知的当前位置。
 * 窄屏由 ArticleTocMobile 接替，避免手机上完全没有目录入口。
 */
export function ArticleToc({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav
      className="sticky top-[calc(var(--header-h)+2rem)] print:hidden"
      aria-labelledby="article-toc-label"
    >
      <p
        className="font-medium text-[0.6875rem] text-ink-secondary uppercase tracking-[0.16em]"
        id="article-toc-label"
      >
        目录
      </p>
      <ol className="mt-3 border-separator border-l">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={clsxm(
                "-ml-px block min-h-11 border-transparent border-l-2 py-2 text-[0.8125rem] text-ink-secondary leading-5 transition-colors",
                "hover:border-link/50 hover:text-ink focus-visible:border-link focus-visible:text-ink",
                item.level === 3 ? "pl-4" : "pl-3",
              )}
              href={`#${item.id}`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * 手机/平板没有右侧页边，目录改为正文顶部的可折叠入口。
 * 与桌面目录共用同一份 outline，不重复解析标题。
 */
export function ArticleTocMobile({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <details className="group/toc mt-6 border-separator border-y xl:hidden print:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-2 text-callout text-ink-secondary marker:content-none">
        <span>本文目录</span>
        <span className="flex items-center gap-2 text-caption tabular-nums">
          {items.length} 节
          <span
            aria-hidden="true"
            className="text-xs transition-transform group-open/toc:rotate-90 motion-reduce:transition-none"
          >
            ▶
          </span>
        </span>
      </summary>
      <ol className="pb-4">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={clsxm(
                "flex min-h-11 items-center border-separator/70 border-t py-2 text-callout text-link",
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
