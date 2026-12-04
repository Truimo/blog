import type { ToDoBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function ToDo({
  block,
  children,
}: {
  block: ToDoBlockObjectResponse;
  children?: ReactNode;
}) {
  const checked = block.to_do.checked;
  return (
    <div className={clsxm("py-1.5", colorClass(block.to_do.color))}>
      <div className="flex items-start gap-3 leading-[1.7]">
        <span
          aria-hidden="true"
          className={clsxm(
            "mt-[0.28em] inline-flex size-[1.05rem] shrink-0 items-center justify-center border text-[0.625rem] leading-none",
            checked
              ? "border-accent bg-accent text-button-fg"
              : "border-separator-strong bg-transparent",
          )}
        >
          {checked ? "✓" : ""}
        </span>
        <span
          className={clsxm(
            "min-w-0 break-words",
            checked && "text-ink-secondary line-through",
          )}
        >
          <RichText rich_text={block.to_do.rich_text} />
          <span className="sr-only">（{checked ? "已完成" : "未完成"}）</span>
        </span>
      </div>
      {children && <div className="mt-1 pl-7">{children}</div>}
    </div>
  );
}
