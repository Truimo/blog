import type { EmbedBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";

// Excalidraw 等服务端渲染嵌入的后续落点；当前显示占位链接。
export function Embed({ block }: { block: EmbedBlockObjectResponse }) {
  return (
    <a
      href={block.embed.url}
      target="_blank"
      rel="noreferrer"
      className="my-3 flex min-h-11 items-center gap-2 rounded-xl border border-separator bg-surface px-4 py-3 text-callout text-ink-secondary transition-colors hover:border-link hover:text-link-hover"
    >
      <span aria-hidden="true">🔗</span>
      <span className="break-all">Embed: {block.embed.url}</span>
    </a>
  );
}
