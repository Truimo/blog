import type {
  ChildDatabaseBlockObjectResponse,
  ChildPageBlockObjectResponse,
  LinkToPageBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";

export function Divider() {
  return <hr className="my-10 w-12 border-separator border-t" />;
}

// Notion's breadcrumb requires page-parent lookups we don't perform;
// render nothing rather than an empty stub.
export function Breadcrumb() {
  return null;
}

export function ChildPage({
  title,
}: {
  title: ChildPageBlockObjectResponse["child_page"]["title"];
}) {
  return (
    <BlockWrapper className="my-2">
      <span className="break-all">
        {title}
        <span className="ml-2 text-caption text-ink-secondary">
          子页面未展开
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
        {title}
        <span className="ml-2 text-caption text-ink-secondary">
          子数据库未展开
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
  const rawId =
    target.type === "page_id"
      ? target.page_id
      : target.type === "database_id"
        ? target.database_id
        : target.comment_id;
  const cleanId = rawId.replace(/[^0-9a-f]/gi, "");
  return (
    <BlockWrapper className="my-2">
      <a
        href={`https://www.notion.so/${cleanId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-link underline underline-offset-2 transition-colors hover:text-link-hover"
      >
        页面链接
        <span className="sr-only">（在新标签页打开）</span>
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
    <div className="my-3 border-separator border-l pl-4 text-caption text-ink-secondary italic">
      此内容类型暂不支持在网页中显示
    </div>
  );
}
