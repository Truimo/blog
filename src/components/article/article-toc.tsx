import type { TocItem } from "@/components/notion/outline";
import { clsxm } from "@/lib/utils";

/**
 * 桌面侧栏目录。服务端渲染，不监听滚动；当前项由浏览器 :target 标出，
 * 没有额外的粘性高亮，避免脚本与阅读位置不同步。
 */
export function ArticleToc({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav
      className="sticky top-[calc(var(--header-h)+2.5rem)] print:hidden"
      aria-labelledby="article-toc-label"
    >
      <p
        className="font-mono text-[0.6875rem] font-medium text-ink-tertiary uppercase tracking-[0.12em]"
        id="article-toc-label"
      >
        目录
      </p>
      <ol className="mt-3 space-y-0.5 border-l border-separator pl-3">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={clsxm(
                "-ml-3 block border-l-2 border-transparent py-1 pl-3 text-[0.8125rem] text-ink-secondary leading-5 transition-colors",
                "hover:text-ink focus-visible:text-ink",
                item.level === 3 ? "pl-6" : "pl-3",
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
    <details className="group/toc mt-8 rounded-[0.75rem] bg-surface px-4 xl:hidden print:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-caption text-ink-secondary marker:content-none">
        <span>本文目录</span>
        <span className="flex items-center gap-2 font-mono text-[0.6875rem] text-ink-tertiary tabular-nums">
          {items.length} 节
          <span
            aria-hidden="true"
            className="text-[0.625rem] transition-transform group-open/toc:rotate-90 motion-reduce:transition-none"
          >
            ▶
          </span>
        </span>
      </summary>
      <ol className="pb-3">
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={clsxm(
                "flex min-h-11 items-center text-callout text-ink-secondary transition-colors hover:text-ink",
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
