import type { ToggleBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { BlockWrapper } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function Toggle({
  block,
  children,
}: {
  block: ToggleBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <details
      className={clsxm("group/toggle my-1.5", colorClass(block.toggle.color))}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 py-1 leading-[1.8] transition-colors marker:content-none hover:text-link-hover">
        <span
          aria-hidden="true"
          className="inline-block shrink-0 text-ink-secondary text-xs transition-transform group-open/toggle:rotate-90 motion-reduce:transition-none"
        >
          ▶
        </span>
        <span className="min-w-0 break-words">
          <RichText rich_text={block.toggle.rich_text} />
        </span>
      </summary>
      <div className="border-separator/80 border-l pl-5">
        <BlockWrapper>{children}</BlockWrapper>
      </div>
    </details>
  );
}
