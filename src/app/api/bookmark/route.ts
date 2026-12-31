import { getBookmarkMeta, isSafeUrl } from "@/lib/bookmark";
import { blogLink } from "@/lib/site-info";

const MAX_BODY_BYTES = 2048;

function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (
    secFetchSite &&
    secFetchSite !== "same-origin" &&
    secFetchSite !== "same-site" &&
    secFetchSite !== "none"
  ) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const reqOrigin = new URL(request.url).origin;
    const siteOrigin = new URL(blogLink).origin;
    return origin === reqOrigin || origin === siteOrigin;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return Response.json({ error: "Payload too large" }, { status: 413 });
    }
    body = JSON.parse(rawText);
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const rawUrl =
    body !== null && typeof body === "object" && "url" in body
      ? (body as { url?: unknown }).url
      : undefined;

  if (typeof rawUrl !== "string" || !isSafeUrl(rawUrl)) {
    return Response.json({ error: "No URL provided" }, { status: 400 });
  }

  const result = await getBookmarkMeta(rawUrl);
  if (!result) {
    return Response.json({ error: "Illegal request" }, { status: 400 });
  }
  return Response.json(result, {
    headers: {
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
