import type { ToDoBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export function ToDo({ block }: { block: ToDoBlockObjectResponse }) {
  return (
    <label
      className={clsxm(
        "flex cursor-default items-start gap-2.5 py-1 leading-[1.75]",
        block.to_do.checked && "text-ink-secondary line-through",
        colorClass(block.to_do.color),
      )}
    >
      <input
        type="checkbox"
        defaultChecked={block.to_do.checked}
        readOnly
        tabIndex={-1}
        className="mt-[0.4em] size-4 shrink-0 accent-link"
      />
      <span className="min-w-0 break-words">
        <RichText rich_text={block.to_do.rich_text} />
      </span>
    </label>
  );
}
