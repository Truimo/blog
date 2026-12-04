import { notionFileResponse } from "@/lib/notion-file";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/notion/file/[id]">,
) {
  const { id } = await ctx.params;
  return notionFileResponse(id, ["file", "pdf"], "file");
}
