import type { QuoteBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";

/** 引用：左侧 3px 强调色竖条 + 表面底色，与正文形成层次而不是靠缩进 */
export function Quote({
  block,
  children,
}: {
  block: QuoteBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <BlockWrapper color={block.quote.color}>
      <blockquote className="my-3 rounded-r-lg border-link border-l-[3px] bg-surface py-3 pr-4 pl-4 text-ink-secondary">
        <p className="break-words leading-[1.75] [&:not(:first-child)]:mt-2">
          <RichText rich_text={block.quote.rich_text} />
        </p>
        {children}
      </blockquote>
    </BlockWrapper>
  );
}
