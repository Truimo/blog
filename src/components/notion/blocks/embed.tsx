import type { EmbedBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { RichText } from "@/components/notion/rich-text";
import { safeHref } from "@/lib/url";

export function Embed({ block }: { block: EmbedBlockObjectResponse }) {
  const host = getHost(block.embed.url);
  const href = safeHref(block.embed.url);
  const body = (
    <span className="min-w-0">
      <span className="embedded-link__title">{host || "外部嵌入"}</span>
      <span className="embedded-link__meta">{block.embed.url}</span>
    </span>
  );
  return (
    <div className="my-5">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="embedded-link"
        >
          {body}
          <span className="sr-only">（在新标签页打开）</span>
        </a>
      ) : (
        <div className="embedded-link">{body}</div>
      )}
      {block.embed.caption.length > 0 && (
        <p className="mt-2 text-caption text-ink-secondary">
          <RichText rich_text={block.embed.caption} />
        </p>
      )}
    </div>
  );
}

function getHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
