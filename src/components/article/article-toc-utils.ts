import type { TocItem } from "@/components/notion/outline";

export const MIN_TOC_ITEMS = 3;

export type TocNode = TocItem & { children: TocNode[] };

/** 把扁平大纲收成两级，避免目录在窄栏里画出一棵过深的树。 */
export function nestToc(items: TocItem[]): TocNode[] {
  const roots: TocNode[] = [];
  let parent: TocNode | null = null;

  for (const item of items) {
    const node = { ...item, children: [] };
    if (item.level === 3 && parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
      parent = item.level === 2 ? node : null;
    }
  }

  return roots;
}
