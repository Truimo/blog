import type { ColumnBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { CSSProperties, ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { clsxm } from "@/lib/utils";

/**
 * 分栏用容器查询而不是视口断点：正文列本身比视口窄，
 * 窄屏上按视口算会把两栏硬塞进 672px，每栏只剩 20 个字。
 * `@container` 量的是这一块实际可用宽度，嵌在别的窄容器里也不会算错。
 */
export function ColumnList({
  columnCount,
  children,
}: {
  columnCount: number;
  children?: ReactNode;
}) {
  return (
    <BlockWrapper>
      {/* 容器必须是祖先，不能是被查询的元素本身：
          把 `@container` 和 `@lg:` 写在同一个元素上等于问自己有多宽，永远不会命中。 */}
      <div className="@container">
        <div
          className="grid grid-cols-1 gap-x-3 @lg:grid-cols-[repeat(var(--col-count),minmax(0,1fr))]"
          style={{ "--col-count": String(columnCount) } as CSSProperties}
        >
          {children}
        </div>
      </div>
    </BlockWrapper>
  );
}

/**
 * 单栏宽度比：Notion 给的是 0–1 的比例。
 * 用 `min-width` 而不是 `flex-basis`，窄屏换行后每栏仍能占满整行，
 * 不会留下用百分比算出来的窄条。
 */
export function Column({
  block,
  children,
}: {
  block: ColumnBlockObjectResponse;
  children?: ReactNode;
}) {
  const ratio = block.column.width_ratio;
  const style =
    typeof ratio === "number" && ratio > 0 && ratio !== 1
      ? ({ "--col-ratio": String(ratio) } as CSSProperties)
      : undefined;

  return (
    <section
      className={clsxm(
        "min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        style && "@lg:min-w-[calc(var(--col-ratio)*100%)]",
      )}
      style={style}
    >
      {children}
    </section>
  );
}
