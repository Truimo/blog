import { notionFileResponse } from "@/lib/notion-file";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/notion/image/[id]">,
) {
  const { id } = await ctx.params;
  return notionFileResponse(id, ["image"], "image");
}
