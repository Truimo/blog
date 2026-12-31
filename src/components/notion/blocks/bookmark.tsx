import type {
  BookmarkBlockObjectResponse,
  LinkPreviewBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import { Suspense } from "react";
import { BlockWrapper, InlineBlock } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";
import { type BookmarkMeta, getBookmarkMeta } from "@/lib/bookmark";
import { safeHref } from "@/lib/url";

function getHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function BookmarkView({
  url,
  meta,
}: {
  url: string;
  meta?: BookmarkMeta | null;
}) {
  const host = getHost(url);
  const href = safeHref(url);
  const title = meta?.title ?? host;
  const description = meta?.description ?? meta?.open_graph?.description;
  const content = (
    <div className="min-w-0">
      <p className="embedded-link__title">{title}</p>
      {description && (
        <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-ink-secondary leading-4">
          {description}
        </p>
      )}
      <p className="embedded-link__meta">{url}</p>
    </div>
  );

  if (!href) {
    return <div className="embedded-link">{content}</div>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="embedded-link"
    >
      {content}
      <span className="sr-only">（在新标签页打开）</span>
    </a>
  );
}

async function ResolvedBookmark({ url }: { url: string }) {
  const meta = await getBookmarkMeta(url);
  return <BookmarkView url={url} meta={meta} />;
}

function BookmarkEntry({ url }: { url: string }) {
  return (
    <Suspense fallback={<BookmarkView url={url} />}>
      <ResolvedBookmark url={url} />
    </Suspense>
  );
}

export function Bookmark({ block }: { block: BookmarkBlockObjectResponse }) {
  const url = block.bookmark.url;
  return (
    <BlockWrapper className="my-5 py-0">
      <BookmarkEntry url={url} />
      {block.bookmark.caption.length > 0 && (
        <InlineBlock className="mt-2 text-caption text-ink-secondary">
          <RichText rich_text={block.bookmark.caption} />
        </InlineBlock>
      )}
    </BlockWrapper>
  );
}

export function LinkPreview({
  block,
}: {
  block: LinkPreviewBlockObjectResponse;
}) {
  return (
    <BlockWrapper className="my-5 py-0">
      <BookmarkEntry url={block.link_preview.url} />
    </BlockWrapper>
  );
}
