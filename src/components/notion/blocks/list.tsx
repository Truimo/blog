import type {
  BulletedListItemBlockObjectResponse,
  NumberedListItemBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

/**
 * 列表项只负责内容与 Notion 文字色。项目符号、编号由原生 list-style
 * 渲染：读屏能听到真实序号，Safari 也不会因为自绘 marker 丢掉列表语义。
 *
 * 子块直接从文本缩进开始：嵌套列表会由自己的 padding 再缩进一级，
 * 不再额外加一层固定左内边距。
 */
function ListRow({ color, children }: { color?: string; children: ReactNode }) {
  return (
    <li
      className={clsxm("break-words py-1.5 leading-[1.8]", colorClass(color))}
    >
      {children}
    </li>
  );
}

export function BulletList({
  items,
}: {
  items: {
    block: BulletedListItemBlockObjectResponse;
    children?: ReactNode;
  }[];
}) {
  return (
    <ul className="my-2">
      {items.map(({ block, children }) => (
        <ListRow key={block.id} color={block.bulleted_list_item.color}>
          <RichText rich_text={block.bulleted_list_item.rich_text} />
          {children && <div className="mt-1">{children}</div>}
        </ListRow>
      ))}
    </ul>
  );
}

const LIST_STYLE = {
  numbers: "decimal",
  letters: "lower-alpha",
  roman: "lower-roman",
} as const;

export function NumberList({
  items,
  start,
  format,
}: {
  items: {
    block: NumberedListItemBlockObjectResponse;
    children?: ReactNode;
  }[];
  start?: number;
  format?: "letters" | "numbers" | "roman";
}) {
  /* Notion 的 list_start_index 是 0 基；HTML 的 start 与显示编号都是 1 基。 */
  const resolvedFormat =
    format ?? items[0]?.block.numbered_list_item.list_format ?? "numbers";

  return (
    <ol
      className="my-2"
      start={start === undefined ? undefined : start + 1}
      style={{ listStyleType: LIST_STYLE[resolvedFormat] }}
    >
      {items.map(({ block, children }) => {
        const item = block.numbered_list_item;
        return (
          <ListRow key={block.id} color={item.color}>
            <RichText rich_text={item.rich_text} />
            {children && <div className="mt-1">{children}</div>}
          </ListRow>
        );
      })}
    </ol>
  );
}
