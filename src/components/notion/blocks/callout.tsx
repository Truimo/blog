import type { CalloutBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { Icon } from "@/components/notion/blocks/icon";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function Callout({
  block,
  children,
}: {
  block: CalloutBlockObjectResponse;
  children?: ReactNode;
}) {
  // 提示块自己带底色时不再套边框与表面底色，否则两层叠加会发灰
  const hasOwnBackground = block.callout.color.endsWith("_background");

  return (
    <div
      className={clsxm(
        "my-3 rounded-xl px-4 py-3 leading-[1.75]",
        hasOwnBackground ? undefined : "border border-separator bg-surface",
        colorClass(block.callout.color),
      )}
    >
      <p className="break-words">
        {block.callout.icon && (
          <>
            <Icon icon={block.callout.icon} />
            <span>&nbsp;</span>
          </>
        )}
        <RichText rich_text={block.callout.rich_text} />
      </p>
      {children}
    </div>
  );
}
