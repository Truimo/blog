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
    <BlockWrapper className="quote-block not-prose" color={block.quote.color}>
      <blockquote className="quote">
        <p className="quote__text">
          <RichText rich_text={block.quote.rich_text} />
        </p>
        {children && <div className="quote__children">{children}</div>}
      </blockquote>
    </BlockWrapper>
  );
}
