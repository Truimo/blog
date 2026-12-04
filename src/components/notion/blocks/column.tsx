import type { ColumnBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { CSSProperties, ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";

/**
 * 分栏用容器查询而不是视口断点：正文列本身比视口窄，
 * 窄屏上按视口算会把两栏硬塞进 672px，每栏只剩 20 个字。
 * `@container` 量的是这一块实际可用宽度，嵌在别的窄容器里也不会算错。
 *
 * 宽比交给 `grid-template-columns` 的 `fr` 分配，不给子项加 `min-width`：
 * 子项各取「容器 50%」的 min-width 时，加一个 gap 就比容器宽 12px，
 * 栏数越多溢出越大。`fr` 先把 gap 扣掉，剩下的才按比例分。
 */
export function ColumnList({
  ratios,
  children,
}: {
  /** 各栏的 `width_ratio`（Notion 给 0–1）；缺省或全为 1 时等分 */
  ratios?: (number | undefined)[];
  children?: ReactNode;
}) {
  const template = colTemplate(ratios);
  return (
    <BlockWrapper className="my-2">
      {/* 容器必须是祖先，不能是被查询的元素本身：
          把 `@container` 和 `@lg:` 写在同一个元素上等于问自己有多宽，永远不会命中。 */}
      <div className="@container">
        <div
          className="grid grid-cols-1 gap-x-6 @lg:grid-cols-(--col-template)"
          style={{ "--col-template": template } as CSSProperties}
        >
          {children}
        </div>
      </div>
    </BlockWrapper>
  );
}

/**
 * `minmax(0, …fr)` 里的 0 下限很关键：没有它，长单词或宽代码会把列撑破；
 * 有了它，内容再不听话也只是在自己的列里换行/滚动。
 */
function colTemplate(ratios: (number | undefined)[] | undefined): string {
  if (!ratios || ratios.length === 0) {
    return "minmax(0, 1fr)";
  }
  const tracks = ratios.map((ratio) => {
    const value =
      typeof ratio === "number" && ratio > 0 && Number.isFinite(ratio)
        ? ratio
        : 1;
    return `minmax(0, ${value}fr)`;
  });
  return tracks.join(" ");
}

/** 单栏：宽度完全由父级模板决定，自己不参与分配，因此 never 溢出。 */
export function Column({
  children,
}: {
  block: ColumnBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <section className="min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {children}
    </section>
  );
}
