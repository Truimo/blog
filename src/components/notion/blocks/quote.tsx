import type { QuoteBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";

/** 引用：只用左侧细竖条与略大的字，避免每段都变成卡片。 */
export function Quote({
  block,
  children,
}: {
  block: QuoteBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <BlockWrapper className="my-5" color={block.quote.color}>
      <blockquote className="border-link/70 border-l-2 py-1 pl-5 text-[1.0625rem] text-ink-secondary italic leading-[1.8]">
        <p className="break-words [&:not(:first-child)]:mt-2">
          <RichText rich_text={block.quote.rich_text} />
        </p>
        {children}
      </blockquote>
    </BlockWrapper>
  );
}
