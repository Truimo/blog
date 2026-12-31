import { getBookmarkMeta, isSafeUrl } from "@/lib/bookmark";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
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
  return Response.json(result);
}
