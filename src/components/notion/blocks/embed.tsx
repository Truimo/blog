import type { EmbedBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { RichText } from "@/components/notion/rich-text";

export function Embed({ block }: { block: EmbedBlockObjectResponse }) {
  const host = getHost(block.embed.url);
  return (
    <div className="my-5">
      <a
        href={block.embed.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-14 items-center gap-3 rounded-md border border-separator px-4 py-3 text-callout transition-colors hover:border-link hover:text-link-hover"
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-caption text-ink-secondary"
        >
          ↗
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium text-ink">
            {host || "外部嵌入"}
          </span>
          <span className="block truncate text-caption text-ink-secondary">
            {block.embed.url}
          </span>
        </span>
        <span className="sr-only">（在新标签页打开）</span>
      </a>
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
