import {
  type HeadingContent,
  type HeadingLevel,
  headingId,
} from "@/components/notion/blocks/heading";
import type { Block } from "@/types";

export interface HeadingInfo {
  level: HeadingLevel;
  id?: string;
  text: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface NotionOutline {
  byBlock: Map<string, HeadingInfo>;
  toc: TocItem[];
}

const NOTION_HEADING = /^heading_([1-4])$/;

function notionHeadingLevel(block: Block): number | null {
  const match = NOTION_HEADING.exec(block.type);
  return match ? Number(match[1]) : null;
}

/** 取标题块的富文本内容（四个层级共用一套 type guard） */
export function headingContent(
  block: Block,
): HeadingContent["rich_text"] | null {
  switch (block.type) {
    case "heading_1":
      return block.heading_1.rich_text;
    case "heading_2":
      return block.heading_2.rich_text;
    case "heading_3":
      return block.heading_3.rich_text;
    case "heading_4":
      return block.heading_4.rich_text;
    default:
      return null;
  }
}

function plainHeadingText(richText: HeadingContent["rich_text"]): string {
  return richText
    .map((item) => item.plain_text)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 按整篇文档算标题层级与锚点，保证读屏大纲不跳级、同页不出重复 id。
 *
 * 层级规则：最浅的那一级落到 `h2`（页面标题是唯一的 `h1`），之后逐级 +1；
 * 同时兜一道「最多只比上一个标题深一级」，因此表中缺 heading_3 也不会出现
 * `h2 → h4` 这种跳级。
 *
 * 锚点去重：整篇共用一个 `used` 计数表，因为文档里未知根块属于哪个子树，
 * 只有一次性扫完才能保证全篇唯一。TOC 与正文共用返回的同一份结果。
 */
export function buildOutline(blocks: Block[]): NotionOutline {
  let shallowest = Number.POSITIVE_INFINITY;

  const scan = (list: Block[]) => {
    for (const block of list) {
      const level = notionHeadingLevel(block);
      if (level !== null && level < shallowest) shallowest = level;
      if (block.has_children && block.children) scan(block.children);
    }
  };
  scan(blocks);

  const byBlock = new Map<string, HeadingInfo>();
  const toc: TocItem[] = [];
  if (!Number.isFinite(shallowest)) return { byBlock, toc };

  const used = new Map<string, number>();
  let previous = 1;

  const assign = (list: Block[]) => {
    for (const block of list) {
      const notionLevel = notionHeadingLevel(block);
      if (notionLevel !== null) {
        const desired = Math.min(2 + (notionLevel - shallowest), 5);
        const level = Math.max(2, Math.min(desired, previous + 1));
        previous = level;

        const content = headingContent(block);
        const text = content ? plainHeadingText(content) : "";
        const id = content ? headingId(content, used) : undefined;
        byBlock.set(block.id, { level: level as HeadingLevel, id, text });

        if (id && (level === 2 || level === 3)) {
          toc.push({ id, text, level });
        }
      }
      if (block.has_children && block.children) assign(block.children);
    }
  };
  assign(blocks);

  return { byBlock, toc };
}
