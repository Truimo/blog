import { ArticleFrame } from "@/components/article/article-layout";

const lineWidths = ["w-full", "w-[94%]", "w-[88%]", "w-[72%]", "w-[46%]"];

/**
 * 和真实文章头共用列宽和字号节奏，但不预留固定高度。
 * 骨架的高度由内容决定，真实内容到位时不会留下大片空白。
 */
export function ArticleSkeleton() {
  return (
    <ArticleFrame>
      <output className="block" aria-busy="true" aria-live="polite">
        <span className="sr-only">正在加载文章</span>
        <header className="article-title">
          <div className="skeleton-bar h-3 w-20" aria-hidden="true" />
          <div className="mt-6 space-y-4" aria-hidden="true">
            <div className="skeleton-bar h-12 w-[92%] sm:h-16" />
            <div className="skeleton-bar h-12 w-[64%] sm:h-16" />
          </div>
          <div className="mt-7 space-y-2.5" aria-hidden="true">
            <div className="skeleton-bar h-4 w-full max-w-[34rem]" />
            <div className="skeleton-bar h-4 w-[74%] max-w-[26rem]" />
          </div>
          <div
            className="mt-7 flex items-center gap-3 border-t border-separator pt-3"
            aria-hidden="true"
          >
            <div className="skeleton-bar h-3 w-20" />
            <div className="skeleton-bar h-3 w-16" />
          </div>
        </header>

        <div className="article-body mt-10 min-h-[52vh]" aria-hidden="true">
          <div className="space-y-3.5">
            {lineWidths.map((width) => (
              <div key={width} className={`skeleton-bar h-4 ${width}`} />
            ))}
          </div>
        </div>
      </output>
    </ArticleFrame>
  );
}
