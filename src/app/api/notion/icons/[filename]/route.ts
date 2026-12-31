import { cacheLife, cacheTag } from "next/cache";

const FILENAME_PATTERN = /^[A-Za-z0-9_-]+\.svg$/;
const MAX_ICON_BYTES = 128 * 1024;
const ALLOWED_ICON_TYPES = new Set([
  "image/svg+xml",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface CachedIconPayload {
  bytes: Uint8Array;
  contentType: string;
}

async function fetchNotionIcon(
  filename: string,
  mode: "" | "light" | "dark",
): Promise<CachedIconPayload | null> {
  "use cache";
  cacheLife("days");
  cacheTag("notion-icons");

  const query = mode ? `?mode=${mode}` : "";
  const url = `https://www.notion.so/icons/${filename}${query}`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        Accept: "image/svg+xml,image/*;q=0.8",
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error("UPSTREAM_UNREACHABLE");
  }

  if (!res.ok) {
    await res.body?.cancel().catch(() => undefined);
    return null;
  }

  const declaredLength = Number(res.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_ICON_BYTES) {
    await res.body?.cancel().catch(() => undefined);
    return null;
  }

  const buffer = await res.arrayBuffer();
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_ICON_BYTES) {
    return null;
  }

  const rawType = res.headers
    .get("Content-Type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  const contentType =
    rawType && ALLOWED_ICON_TYPES.has(rawType) ? rawType : "image/svg+xml";

  return { bytes: new Uint8Array(buffer), contentType };
}

export async function GET(
  request: Request,
  ctx: RouteContext<"/api/notion/icons/[filename]">,
) {
  const { filename } = await ctx.params;

  if (!FILENAME_PATTERN.test(filename)) {
    return new Response("Not Found", { status: 404 });
  }

  // Notion noticons switch fill colors via ?mode=light|dark — forward it.
  const rawMode = new URL(request.url).searchParams.get("mode");
  const mode: "" | "light" | "dark" =
    rawMode === "dark" ? "dark" : rawMode === "light" ? "light" : "";

  let icon: CachedIconPayload | null;
  try {
    icon = await fetchNotionIcon(filename, mode);
  } catch {
    return new Response("Bad Gateway", { status: 502 });
  }

  if (!icon) {
    return new Response("Not Found", { status: 404 });
  }

  const body = new Uint8Array(icon.bytes);

  return new Response(body, {
    headers: {
      "Content-Type": icon.contentType,
      "Cache-Control": "public, max-age=604800, immutable",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
