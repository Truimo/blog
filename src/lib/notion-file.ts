import "server-only";
import process from "node:process";
import { APIErrorCode, isFullBlock } from "@notionhq/client";
import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { getBlockObject } from "@/lib/notion";

export type NotionFileBlockType = "audio" | "file" | "image" | "pdf" | "video";

const CREATOR_ID = process.env.NOTION_CREATOR_ID?.trim() ?? "";
const UUID_PATTERN =
  /^[0-9a-f]{32}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isTrustedSignedUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isNotFoundNotionError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = (error as { code?: unknown }).code;
  return (
    code === APIErrorCode.ObjectNotFound ||
    code === APIErrorCode.ValidationError
  );
}

/**
 * Internal Notion file URLs are signed and expire. Re-resolve the block on
 * each request, then redirect to a fresh URL instead of baking a stale one
 * into the page.
 */
function signedFileUrl(
  block: BlockObjectResponse,
  type: NotionFileBlockType,
): string | null {
  switch (type) {
    case "audio":
      return block.type === "audio" && block.audio.type === "file"
        ? block.audio.file.url
        : null;
    case "file":
      return block.type === "file" && block.file.type === "file"
        ? block.file.file.url
        : null;
    case "image":
      return block.type === "image" && block.image.type === "file"
        ? block.image.file.url
        : null;
    case "pdf":
      return block.type === "pdf" && block.pdf.type === "file"
        ? block.pdf.file.url
        : null;
    case "video":
      return block.type === "video" && block.video.type === "file"
        ? block.video.file.url
        : null;
  }
}

export async function notionFileResponse(
  blockId: string,
  allowedTypes: readonly NotionFileBlockType[],
  label: string,
): Promise<Response> {
  if (
    !UUID_PATTERN.test(blockId) ||
    !CREATOR_ID ||
    CREATOR_ID === "your-creator-id"
  ) {
    return new Response("Not Found", { status: 404 });
  }

  try {
    const block = await getBlockObject(blockId);

    if (!block || !isFullBlock(block) || block.created_by.id !== CREATOR_ID) {
      return new Response("Not Found", { status: 404 });
    }

    for (const type of allowedTypes) {
      const url = signedFileUrl(block, type);
      if (url && isTrustedSignedUrl(url)) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: url,
            // Notion S3 签名有效期约 1 小时，允许浏览器端私有缓存 5 分钟以减少重复代理请求
            "Cache-Control": "private, max-age=300",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }

    return new Response("Not Found", { status: 404 });
  } catch (error) {
    if (isNotFoundNotionError(error)) {
      return new Response("Not Found", { status: 404 });
    }
    console.error(`File GET error (${label}):`, error);
    return new Response(`Failed to GET ${label}`, { status: 500 });
  }
}
