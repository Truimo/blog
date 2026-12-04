import type { QuoteBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";

/** 引用：用柔和底色与略大的字区分语境，避免每段都变成高对比卡片。 */
export function Quote({
  block,
  children,
}: {
  block: QuoteBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <BlockWrapper className="my-5" color={block.quote.color}>
      <blockquote className="rounded-[0.75rem] bg-surface px-5 py-4 text-[1.0625rem] text-ink-secondary italic leading-[1.8]">
        <p className="break-words [&:not(:first-child)]:mt-2">
          <RichText rich_text={block.quote.rich_text} />
        </p>
        {children}
      </blockquote>
    </BlockWrapper>
  );
}
