import type { ReactNode } from "react";
import { Bookmark, LinkPreview } from "@/components/notion/blocks/bookmark";
import { Callout } from "@/components/notion/blocks/callout";
import { Code } from "@/components/notion/blocks/code";
import { Column, ColumnList } from "@/components/notion/blocks/column";
import { Embed } from "@/components/notion/blocks/embed";
import { EquationBlock } from "@/components/notion/blocks/equation";
import {
  Heading,
  type HeadingContent,
  type HeadingLevel,
  headingId,
} from "@/components/notion/blocks/heading";
import { BulletList, NumberList } from "@/components/notion/blocks/list";
import { Audio, FileLike, Img, Video } from "@/components/notion/blocks/media";
import {
  Breadcrumb,
  ChildDatabase,
  ChildPage,
  Divider,
  LinkToPage,
  MeetingNotes,
  SyncedBlock,
  Tab,
  TableOfContents,
  Template,
} from "@/components/notion/blocks/misc";
import { Paragraph } from "@/components/notion/blocks/paragraph";
import { Quote } from "@/components/notion/blocks/quote";
import { Table, TableRow } from "@/components/notion/blocks/table";
import { ToDo } from "@/components/notion/blocks/to-do";
import { Toggle } from "@/components/notion/blocks/toggle";
import type { Block } from "@/types";

export function NotionRenderer({ blocks }: { blocks: Block[] }) {
  const ordered = assignOrders(blocks);
  const headings = computeHeadings(blocks);
  return (
    <>
      {ordered.map(({ block, order }) => (
        <RendererWithChildren
          key={block.id}
          block={block}
          order={order}
          headings={headings}
        />
      ))}
    </>
  );
}

const NOTION_HEADING = /^heading_([1-4])$/;

function notionHeadingLevel(block: Block): number | null {
  const m = NOTION_HEADING.exec(block.type);
  return m ? Number(m[1]) : null;
}

/** 每个标题块算好的渲染层级与已去重的锚点 id */
interface HeadingInfo {
  level: HeadingLevel;
  id?: string;
}

/**
 * 按整篇文档算标题层级与锚点，保证读屏大纲不跳级、同页不出重复 id。
 *
 * 层级规则：最浅的那一级落到 `h2`（页面标题是唯一的 `h1`），之后逐级 +1；
 * 同时兜一道「最多只比上一个标题深一级」，因此表中缺 heading_3 也不会出现
 * `h2 → h4` 这种跳级。
 *
 * 锚点去重：整篇共用一个 `used` 计数表，因为文档里未知根块属于哪个子树，
 * 只有一次性扫完才能保证全篇唯一。
 */
function computeHeadings(blocks: Block[]): Map<string, HeadingInfo> {
  let shallowest = Number.POSITIVE_INFINITY;
  const scan = (list: Block[]) => {
    for (const block of list) {
      const level = notionHeadingLevel(block);
      if (level !== null && level < shallowest) shallowest = level;
      if (block.has_children && block.children) scan(block.children);
    }
  };
  scan(blocks);

  const headings = new Map<string, HeadingInfo>();
  if (!Number.isFinite(shallowest)) return headings;

  const used = new Map<string, number>();
  let previous = 1;
  const assign = (list: Block[]) => {
    for (const block of list) {
      const level = notionHeadingLevel(block);
      if (level !== null) {
        const desired = Math.min(2 + (level - shallowest), 5);
        const next = Math.max(2, Math.min(desired, previous + 1));
        previous = next;
        const content = headingContent(block);
        headings.set(block.id, {
          level: next as HeadingLevel,
          id: content ? headingId(content, used) : undefined,
        });
      }
      if (block.has_children && block.children) assign(block.children);
    }
  };
  assign(blocks);
  return headings;
}

/** 取标题块的富文本内容（四个层级共用一套 type guard） */
function headingContent(block: Block): HeadingContent["rich_text"] | null {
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

function assignOrders(blocks: Block[]): { block: Block; order: number }[] {
  let order = 0;
  return blocks.map((block) => {
    if (block.type === "numbered_list_item") {
      order++;
    } else if (block.type.startsWith("heading_")) {
      order = 0;
    }
    return { block, order };
  });
}

function RendererWithChildren({
  block,
  order,
  isHeaderRow,
  headings,
}: {
  block: Block;
  order: number;
  isHeaderRow?: boolean;
  headings: Map<string, HeadingInfo>;
}) {
  const children = block.has_children ? block.children : null;
  const orderedChildren = assignOrders(children ?? []);
  const isTable = block.type === "table" && block.has_children;
  const hasColumnHeader = isTable && block.table.has_column_header;
  const hasRowHeader = isTable && block.table.has_row_header;
  const childNodes = orderedChildren.map(
    ({ block: child, order: childOrder }, idx) => (
      <RendererWithChildren
        key={child.id}
        block={child}
        order={childOrder}
        isHeaderRow={hasColumnHeader && idx === 0}
        headings={headings}
      />
    ),
  );
  return (
    <RenderBlock
      block={block}
      order={order}
      headings={headings}
      isHeaderRow={isHeaderRow}
      isRowHeaderColumn={hasRowHeader}
    >
      {childNodes}
    </RenderBlock>
  );
}

function RenderBlock({
  block,
  order,
  isHeaderRow,
  isRowHeaderColumn,
  headings,
  children,
}: {
  block: Block;
  order: number;
  isHeaderRow?: boolean;
  isRowHeaderColumn?: boolean;
  headings: Map<string, HeadingInfo>;
  children?: ReactNode;
}) {
  const heading = headings.get(block.id);
  const headingLevel = heading?.level ?? 2;
  const headingAnchor = heading?.id;
  switch (block.type) {
    case "paragraph":
      return <Paragraph block={block}>{children}</Paragraph>;
    case "heading_1":
      return (
        <Heading
          content={block.heading_1}
          level={headingLevel}
          id={headingAnchor}
        >
          {children}
        </Heading>
      );
    case "heading_2":
      return (
        <Heading
          content={block.heading_2}
          level={headingLevel}
          id={headingAnchor}
        >
          {children}
        </Heading>
      );
    case "heading_3":
      return (
        <Heading
          content={block.heading_3}
          level={headingLevel}
          id={headingAnchor}
        >
          {children}
        </Heading>
      );
    case "heading_4":
      return (
        <Heading
          content={block.heading_4}
          level={headingLevel}
          id={headingAnchor}
        >
          {children}
        </Heading>
      );
    case "bulleted_list_item":
      return <BulletList block={block}>{children}</BulletList>;
    case "numbered_list_item":
      return (
        <NumberList block={block} order={order}>
          {children}
        </NumberList>
      );
    case "to_do":
      return <ToDo block={block} />;
    case "toggle":
      return <Toggle block={block}>{children}</Toggle>;
    case "quote":
      return <Quote block={block}>{children}</Quote>;
    case "callout":
      return <Callout block={block}>{children}</Callout>;
    case "divider":
      return <Divider />;
    case "equation":
      return <EquationBlock block={block} />;
    case "column_list":
      return <ColumnList ratios={columnRatios(block)}>{children}</ColumnList>;
    case "column":
      return <Column block={block}>{children}</Column>;
    case "table":
      return <Table>{children}</Table>;
    case "table_row":
      return (
        <TableRow
          block={block}
          isHeaderRow={isHeaderRow}
          isRowHeaderColumn={isRowHeaderColumn}
        />
      );
    case "code":
      return <Code block={block} />;
    case "image":
      return <Img block={block} />;
    case "video":
      return <Video block={block} />;
    case "audio":
      return <Audio block={block} />;
    case "file":
      return <FileLike block={block} kind="file" />;
    case "pdf":
      return <FileLike block={block} kind="pdf" />;
    case "bookmark":
      return <Bookmark block={block} />;
    case "link_preview":
      return <LinkPreview block={block} />;
    case "embed":
      return <Embed block={block} />;
    case "breadcrumb":
      return <Breadcrumb />;
    case "table_of_contents":
      return <TableOfContents />;
    case "child_page":
      return <ChildPage title={block.child_page.title} />;
    case "child_database":
      return <ChildDatabase title={block.child_database.title} />;
    case "link_to_page":
      return <LinkToPage target={block.link_to_page} />;
    case "synced_block":
      // synced_from 引用型无法在渲染期取源块，仅渲染携带 children 的副本
      if (block.synced_block.synced_from !== null) return null;
      return <SyncedBlock>{children}</SyncedBlock>;
    case "tab":
      return <Tab />;
    case "template":
      return <Template />;
    case "meeting_notes":
    case "transcription":
      return <MeetingNotes />;
    case "unsupported":
      return null;
    default:
      return null;
  }
}

/** 各栏的宽比，顺序与 children 一致；没设置的栏用 undefined，由渲染端当 1 处理 */
function columnRatios(block: Block): (number | undefined)[] | undefined {
  if (!block.has_children || !block.children) return undefined;
  return block.children.map((child) =>
    child.type === "column" ? child.column.width_ratio : undefined,
  );
}
