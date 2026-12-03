import type {
  BulletedListItemBlockObjectResponse,
  NumberedListItemBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

/**
 * 列表项：标记放在一个定宽列里，折行后文字与首行左对齐（悬挂缩进），
 * 而不是缩到标记的下方。标记本身不进读屏。
 */
function ListRow({
  marker,
  color,
  children,
}: {
  marker: ReactNode;
  color?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={clsxm("flex gap-2.5 py-1 leading-[1.75]", colorClass(color))}
    >
      <span
        aria-hidden="true"
        className="min-w-5 shrink-0 select-none text-right text-ink-secondary tabular-nums"
      >
        {marker}
      </span>
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}

export function BulletList({
  block,
  children,
}: {
  block: BulletedListItemBlockObjectResponse;
  children?: ReactNode;
}) {
  return (
    <>
      <ListRow marker="•" color={block.bulleted_list_item.color}>
        <RichText rich_text={block.bulleted_list_item.rich_text} />
      </ListRow>
      {children && <div className="pl-7">{children}</div>}
    </>
  );
}

const ROMAN = [
  [1000, "m"],
  [900, "cm"],
  [500, "d"],
  [400, "cd"],
  [100, "c"],
  [90, "xc"],
  [50, "l"],
  [40, "xl"],
  [10, "x"],
  [9, "ix"],
  [5, "v"],
  [4, "iv"],
  [1, "i"],
] as const;

function toRoman(n: number): string {
  let result = "";
  for (const [value, numeral] of ROMAN) {
    while (n >= value) {
      result += numeral;
      n -= value;
    }
  }
  return result;
}

/** Formats a 1-based index for a Notion numbered list item. */
export function formatOrder(
  index: number,
  format: "numbers" | "letters" | "roman",
): string {
  if (format === "roman") return toRoman(index);
  if (format === "letters") {
    // a, b, ... z, aa, ab ...
    let n = index;
    let result = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      result = String.fromCharCode(97 + rem) + result;
      n = Math.floor((n - 1) / 26);
    }
    return result;
  }
  return String(index);
}

export function NumberList({
  block,
  order,
  children,
}: {
  block: NumberedListItemBlockObjectResponse;
  order: number;
  children?: ReactNode;
}) {
  const item = block.numbered_list_item;
  const start = item.list_start_index ?? 1;
  const format = item.list_format ?? "numbers";
  return (
    <>
      <ListRow
        marker={`${formatOrder(order + start, format)}.`}
        color={item.color}
      >
        <RichText rich_text={item.rich_text} />
      </ListRow>
      {children && <div className="pl-7">{children}</div>}
    </>
  );
}
