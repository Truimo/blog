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
        "my-5 rounded-lg border-l-2 px-4 py-3.5 leading-[1.75]",
        hasOwnBackground
          ? "border-l-ink-secondary/50"
          : "border-l-link/60 bg-surface/70",
        colorClass(block.callout.color),
      )}
    >
      <p className="break-words text-[0.975rem]">
        {block.callout.icon && (
          <span className="mr-2 inline-flex align-[-0.15em]">
            <Icon icon={block.callout.icon} />
          </span>
        )}
        <RichText rich_text={block.callout.rich_text} />
      </p>
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
