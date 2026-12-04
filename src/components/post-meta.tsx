import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";
import type { Category as CategoryType, Tag } from "@/types";

export function Category({ category }: { category: CategoryType }) {
  return (
    <span
      className={clsxm(
        colorClass(category.color),
        "font-mono text-caption tracking-[0.08em]",
      )}
    >
      {category.name}
    </span>
  );
}

/**
 * 标签：次要灰文本，不再用彩色胶囊。
 * 全站彩色语义只留两处（链接、分类），否则彩色比标题更抢眼、层级就倒了。
 */
export function Tags({ tags, className }: { tags: Tag[]; className?: string }) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <span className={clsxm(className, "text-ink-tertiary")}>
      {tags.map((tag, index) => (
        <span key={tag.name}>
          {index > 0 && <span aria-hidden="true">、</span>}
          {tag.name}
        </span>
      ))}
    </span>
  );
}
