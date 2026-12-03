import type { ReactNode } from "react";

/**
 * 兜底页面（404 / 出错）的共用版式：小字编号 + 大标题 + 一句说明 + 主操作。
 * 编号只是标记，不抢标题的视觉层级；标题才是页面的主语，也是这一页唯一的 h1。
 * 没有 hooks，服务端与客户端（error.tsx）都能直接引用。
 */
export function StatePage({
  code,
  title,
  description,
  children,
}: {
  code?: string;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-[52vh] flex-col items-center justify-center py-10 text-center">
      {code && (
        <p
          className="font-medium text-caption text-ink-secondary tabular-nums tracking-[0.08em]"
          aria-hidden="true"
        >
          {code}
        </p>
      )}
      <h1 className="mt-3 font-bold text-balance text-ink text-title-2 md:text-display">
        {title}
      </h1>
      <p className="mt-3 max-w-md text-callout text-ink-secondary leading-relaxed">
        {description}
      </p>
      {children && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}

/** 兜底页里的次要按钮样式，保证与全站其他按钮同高同形。 */
export const stateButtonClass =
  "inline-flex min-h-11 items-center rounded-full border border-separator px-5 text-callout text-ink transition-colors hover:border-link hover:text-link-hover";
