import type {
  ChildDatabaseBlockObjectResponse,
  ChildPageBlockObjectResponse,
  LinkToPageBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";

export function Divider() {
  return <hr className="my-8 border-separator border-t" />;
}

// Notion's breadcrumb requires page-parent lookups we don't perform;
// render nothing rather than an empty stub.
export function Breadcrumb() {
  return null;
}

// Real TOC generation needs heading anchors across the whole page,
// which the block renderer doesn't have access to. Placeholder for now.
export function TableOfContents() {
  return (
    <BlockWrapper className="my-3 rounded-xl border border-separator bg-surface px-4 py-3 text-callout text-ink-secondary">
      目录（暂不支持自动生成）
    </BlockWrapper>
  );
}

export function ChildPage({
  title,
}: {
  title: ChildPageBlockObjectResponse["child_page"]["title"];
}) {
  return (
    <BlockWrapper className="my-2">
      <span className="break-all">
        📄&nbsp;{title}
        <span className="text-caption text-ink-secondary">
          （子页面，暂不支持渲染）
        </span>
      </span>
    </BlockWrapper>
  );
}

export function ChildDatabase({
  title,
}: {
  title: ChildDatabaseBlockObjectResponse["child_database"]["title"];
}) {
  return (
    <BlockWrapper className="my-2">
      <span className="break-all">
        🗂&nbsp;{title}
        <span className="text-caption text-ink-secondary">
          （子数据库，暂不支持渲染）
        </span>
      </span>
    </BlockWrapper>
  );
}

export function LinkToPage({
  target,
}: {
  target: LinkToPageBlockObjectResponse["link_to_page"];
}) {
  const id =
    target.type === "page_id"
      ? target.page_id
      : target.type === "database_id"
        ? target.database_id
        : target.comment_id;
  return (
    <BlockWrapper className="my-2">
      <a
        href={`https://www.notion.so/${id.replaceAll("-", "")}`}
        target="_blank"
        rel="noreferrer"
        className="text-link underline underline-offset-2 transition-colors hover:text-link-hover"
      >
        页面链接
      </a>
    </BlockWrapper>
  );
}

// Blocks synced from another block: children were fetched by the data
// layer, so render them directly.
export function SyncedBlock({ children }: { children?: ReactNode }) {
  return <BlockWrapper>{children}</BlockWrapper>;
}

export function Tab() {
  return <UnsupportedNotice />;
}

export function Template() {
  return <UnsupportedNotice />;
}

export function MeetingNotes() {
  return <UnsupportedNotice />;
}

function UnsupportedNotice() {
  return (
    <div className="my-3 rounded-xl border border-separator bg-surface px-4 py-3 text-callout text-ink-secondary">
      此内容类型暂不支持渲染
    </div>
  );
}
