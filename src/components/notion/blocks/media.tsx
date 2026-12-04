import type {
  AudioBlockObjectResponse,
  FileBlockObjectResponse,
  ImageBlockObjectResponse,
  PdfBlockObjectResponse,
  RichTextItemResponse,
  VideoBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import { BlockWrapper, InlineBlock } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";
import { safeHref } from "@/lib/url";

function Caption({ caption }: { caption: RichTextItemResponse[] }) {
  if (caption.length === 0) return null;
  return (
    <InlineBlock className="mt-1.5 text-caption text-ink-tertiary">
      <RichText rich_text={caption} />
    </InlineBlock>
  );
}

export function Img({ block }: { block: ImageBlockObjectResponse }) {
  const img = block.image;
  const url =
    img.type === "external"
      ? img.external.url
      : `/api/notion/image/${block.id}`;
  const alt = img.caption.map((c) => c.plain_text).join("");
  return (
    <BlockWrapper className="my-6">
      <figure className="mx-auto w-fit max-w-full">
        {/*
         * Notion API 不返回图片尺寸，不能安全写 width/height。
         * 只给容器一个宽度上限，不锁宽高比：加载前高度可能略动，
         * 但不会把竖图裁成横幅，也不会给每张图强塞一条空横幅。
         */}
        <span className="block min-h-8 min-w-8 max-w-full overflow-hidden">
          {/* biome-ignore lint/performance/noImgElement: remote Notion images without dimensions */}
          <img
            src={url}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="mx-auto block h-auto max-h-[80vh] w-auto max-w-full object-contain"
          />
        </span>
        {img.caption.length > 0 && (
          <figcaption className="mx-auto mt-2.5 max-w-[38rem] break-words text-center text-caption text-ink-tertiary leading-5">
            <RichText rich_text={img.caption} />
          </figcaption>
        )}
      </figure>
    </BlockWrapper>
  );
}

export function Video({ block }: { block: VideoBlockObjectResponse }) {
  const video = block.video;
  const url =
    video.type === "external"
      ? video.external.url
      : `/api/notion/video/${block.id}`;
  return (
    <BlockWrapper className="my-6">
      <figure className="mx-auto w-fit max-w-full">
        {/* biome-ignore lint/a11y/useMediaCaption: Notion videos have no caption tracks */}
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          className="max-w-full bg-surface"
        />
        {video.caption.length > 0 && (
          <figcaption className="mt-1.5 text-caption text-ink-tertiary">
            <RichText rich_text={video.caption} />
          </figcaption>
        )}
      </figure>
    </BlockWrapper>
  );
}

export function Audio({ block }: { block: AudioBlockObjectResponse }) {
  const audio = block.audio;
  const url =
    audio.type === "external"
      ? audio.external.url
      : `/api/notion/audio/${block.id}`;
  return (
    <BlockWrapper className="my-6">
      <div className="border-y border-separator py-3">
        {/* biome-ignore lint/a11y/useMediaCaption: Notion audio has no caption tracks */}
        <audio src={url} controls preload="metadata" className="w-full" />
        <Caption caption={audio.caption} />
      </div>
    </BlockWrapper>
  );
}

/**
 * Renders file / pdf blocks as a plain download link. Notion's signed file
 * URLs expire (~1h), so internal files proxy through the file API route,
 * which re-resolves the block on demand.
 */
function externalFilename(rawUrl: string, fallback: string): string {
  try {
    const pathname = new URL(rawUrl).pathname;
    const segment = pathname.split("/").pop();
    return segment ? decodeURIComponent(segment) : fallback;
  } catch {
    return rawUrl.split("/").pop() || fallback;
  }
}

export function FileLike({
  block,
  kind,
}: {
  block: FileBlockObjectResponse | PdfBlockObjectResponse;
  kind: "file" | "pdf";
}) {
  const content =
    kind === "pdf"
      ? (block as PdfBlockObjectResponse).pdf
      : (block as FileBlockObjectResponse).file;
  const name =
    content.type === "external"
      ? externalFilename(content.external.url, kind)
      : ((content as { name?: string }).name ?? `${kind}`);
  const rawUrl =
    content.type === "external"
      ? content.external.url
      : `/api/notion/file/${block.id}`;
  const href = safeHref(rawUrl);
  const label = (
    <>
      <span aria-hidden="true">{kind === "pdf" ? "PDF" : "FILE"}</span>
      <span className="break-all">{name}</span>
    </>
  );
  return (
    <BlockWrapper className="my-6">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 border-b border-separator py-2 text-callout text-ink transition-colors hover:border-accent hover:text-link-hover"
        >
          {label}
          <span className="sr-only">（在新标签页打开）</span>
        </a>
      ) : (
        <span className="inline-flex min-h-11 items-center gap-2 border-b border-separator py-2 text-callout text-ink-secondary">
          {label}
        </span>
      )}
      <Caption caption={content.caption} />
    </BlockWrapper>
  );
}
