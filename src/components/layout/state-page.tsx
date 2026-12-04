import type { ReactNode } from "react";

/**
 * 兜底页面（404 / 出错）的共用版式：小字编号 + 标题 + 一句说明 + 主操作。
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
    <div className="state-page">
      {code && (
        <p className="state-page__code" aria-hidden="true">
          {code}
        </p>
      )}
      <h1 className="state-page__title">{title}</h1>
      <p className="state-page__description">{description}</p>
      {children && <div className="site-actions">{children}</div>}
    </div>
  );
}

/** 兜底页里的主按钮与次按钮，保证与全站控件同高同形。 */
export const stateButtonClass = "state-button";
export const statePrimaryButtonClass = "state-button state-button--primary";
