import type { QuoteBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";

/** 引用：一条细线，像稿纸上划出的一段旁注。 */
export function Quote({
  block,
  children,
}: {
  block: QuoteBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <BlockWrapper className="my-6" color={block.quote.color}>
      <blockquote className="border-l-2 border-accent pl-5 text-[1.0625rem] text-ink-secondary leading-[1.8]">
        <p className="break-words [&:not(:first-child)]:mt-2">
          <RichText rich_text={block.quote.rich_text} />
        </p>
        {children}
      </blockquote>
    </BlockWrapper>
  );
}
