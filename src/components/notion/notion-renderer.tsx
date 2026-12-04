import type {
  BulletedListItemBlockObjectResponse,
  NumberedListItemBlockObjectResponse,
  TableRowBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import { Fragment, type ReactNode } from "react";
import { Bookmark, LinkPreview } from "@/components/notion/blocks/bookmark";
import { Callout } from "@/components/notion/blocks/callout";
import { Code } from "@/components/notion/blocks/code";
import { Column, ColumnList } from "@/components/notion/blocks/column";
import { Embed } from "@/components/notion/blocks/embed";
import { EquationBlock } from "@/components/notion/blocks/equation";
import { Heading } from "@/components/notion/blocks/heading";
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
  Template,
} from "@/components/notion/blocks/misc";
import { Paragraph } from "@/components/notion/blocks/paragraph";
import { Quote } from "@/components/notion/blocks/quote";
import { Table, TableRow } from "@/components/notion/blocks/table";
import { ToDo } from "@/components/notion/blocks/to-do";
import { Toggle } from "@/components/notion/blocks/toggle";
import { buildOutline, type NotionOutline } from "@/components/notion/outline";
import type { Block } from "@/types";

export function NotionRenderer({
  blocks,
  outline,
}: {
  blocks: Block[];
  /** 页面已算好时复用同一份锚点/层级，避免 TOC 与正文各算一套 */
  outline?: NotionOutline;
}) {
  const resolved = outline ?? buildOutline(blocks);
  return <>{renderBlocks(blocks, resolved.byBlock)}</>;
}

type Headings = Map<string, { level: 2 | 3 | 4 | 5; id?: string }>;

/**
 * 统一入口：顶层与每层 children 都走同一套分组/递归。
 *
 * 相邻同类列表项合并成真正的 `<ul>/<ol>`；列表项自己的 children 再递归
 * 渲染成嵌套列表。返回数组里的每个节点都带 key，避免 React 警告。
 */
function renderBlocks(blocks: Block[], headings: Headings): ReactNode[] {
  const nodes: ReactNode[] = [];
  let index = 0;
  while (index < blocks.length) {
    const block = blocks[index];
    if (
      block.type === "bulleted_list_item" ||
      block.type === "numbered_list_item"
    ) {
      const type = block.type;
      const run: Block[] = [];
      while (index < blocks.length && blocks[index].type === type) {
        run.push(blocks[index]);
        index++;
      }
      const first = run[0];
      nodes.push(
        <Fragment key={first?.id}>{renderListRun(run, headings)}</Fragment>,
      );
      continue;
    }
    nodes.push(
      <Fragment key={block.id}>{renderBlockNode(block, headings)}</Fragment>,
    );
    index++;
  }
  return nodes;
}

function renderListRun(blocks: Block[], headings: Headings): ReactNode {
  const first = blocks[0];
  if (!first) return null;
  const renderItemChildren = (item: Block) =>
    item.has_children && item.children
      ? renderBlocks(item.children, headings)
      : undefined;

  if (first.type === "bulleted_list_item") {
    return (
      <BulletList
        key={first.id}
        items={blocks.map((item) => ({
          block: item as BulletedListItemBlockObjectResponse,
          children: renderItemChildren(item),
        }))}
      />
    );
  }
  if (first.type !== "numbered_list_item") return null;
  return (
    <NumberList
      key={first.id}
      items={blocks.map((item) => ({
        block: item as NumberedListItemBlockObjectResponse,
        children: renderItemChildren(item),
      }))}
      start={first.numbered_list_item.list_start_index}
      format={first.numbered_list_item.list_format}
    />
  );
}

function renderBlockNode(block: Block, headings: Headings): ReactNode {
  const heading = headings.get(block.id);
  const headingLevel = heading?.level ?? 2;
  const headingAnchor = heading?.id;
  const children =
    block.has_children && block.children
      ? renderBlocks(block.children, headings)
      : undefined;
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
    case "numbered_list_item":
      // 列表已在 renderBlocks 中合并渲染；这里只防御直接调用。
      return null;
    case "to_do":
      return <ToDo block={block}>{children}</ToDo>;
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
    case "table": {
      const rows = block.has_children && block.children ? block.children : [];
      const hasColumnHeader = block.table.has_column_header && rows.length > 0;
      return (
        <Table
          header={
            hasColumnHeader ? (
              <TableRow
                block={rows[0] as TableRowBlockObjectResponse}
                isHeaderRow
                isRowHeaderColumn={block.table.has_row_header}
              />
            ) : undefined
          }
        >
          {rows.slice(hasColumnHeader ? 1 : 0).map((row) => (
            <TableRow
              block={row as TableRowBlockObjectResponse}
              isRowHeaderColumn={block.table.has_row_header}
              key={row.id}
            />
          ))}
        </Table>
      );
    }
    case "table_row":
      return <TableRow block={block} />;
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
      // 页面顶部/右侧已有基于全文大纲的目录，跳过 Notion 的重复块。
      return null;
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
