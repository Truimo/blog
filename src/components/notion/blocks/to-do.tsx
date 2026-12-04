import type { ToDoBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function ToDo({ block }: { block: ToDoBlockObjectResponse }) {
  const checked = block.to_do.checked;
  return (
    <div
      className={clsxm(
        "flex items-start gap-3 rounded-[0.5rem] px-3 py-2 leading-[1.7] transition-colors hover:bg-surface",
        checked && "text-ink-secondary line-through",
        colorClass(block.to_do.color),
      )}
    >
      <span
        aria-hidden="true"
        className={clsxm(
          "mt-[0.28em] inline-flex size-[1.05rem] shrink-0 items-center justify-center rounded-[0.3rem] border text-[0.625rem] leading-none",
          checked
            ? "border-accent bg-accent text-button-fg"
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
