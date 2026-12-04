import type { ToDoBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function ToDo({ block }: { block: ToDoBlockObjectResponse }) {
  const checked = block.to_do.checked;
  return (
    <div
      className={clsxm(
        "flex items-start gap-3 py-1.5 leading-[1.8]",
        checked && "text-ink-secondary line-through",
        colorClass(block.to_do.color),
      )}
    >
      <span
        aria-hidden="true"
        className={clsxm(
          "mt-[0.38em] inline-flex size-4 shrink-0 items-center justify-center rounded-[1px] border text-[0.625rem] leading-none",
          checked
            ? "border-ink bg-ink text-canvas"
            : "border-separator-strong bg-transparent",
        )}
      >
        {checked ? "✓" : ""}
      </span>
      <span className="min-w-0 break-words">
        <RichText rich_text={block.to_do.rich_text} />
        <span className="sr-only">（{checked ? "已完成" : "未完成"}）</span>
      </span>
    </div>
  );
}
