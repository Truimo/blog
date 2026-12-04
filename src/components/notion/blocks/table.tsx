import type { TableRowBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";

export function Table({
  header,
  children,
}: {
  header?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      className="scroll-thin my-6 overflow-x-auto rounded-[0.75rem] border border-separator"
      aria-label="文章表格，可用方向键横向滚动"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: 可横向滚动的表格需要键盘访问
      tabIndex={0}
    >
      <table className="w-full min-w-[32rem] table-auto border-collapse text-callout">
        <caption className="sr-only">文章表格</caption>
        {header && <thead>{header}</thead>}
        <tbody>{children}</tbody>
      </table>
    </section>
  );
}

export function TableRow({
  block,
  isHeaderRow,
  isRowHeaderColumn,
}: {
  block: TableRowBlockObjectResponse;
  isHeaderRow?: boolean;
  isRowHeaderColumn?: boolean;
}) {
  return (
    <tr>
      {block.table_row.cells.map((cell, idx) => {
        const isHeader = isHeaderRow || (isRowHeaderColumn && idx === 0);
        const className = isHeader
          ? "border-b border-separator bg-surface px-3.5 py-2.5 text-left font-mono text-[0.75rem] font-semibold text-ink"
          : "border-b border-separator px-3.5 py-2.5 align-top text-[0.875rem] text-ink-secondary";
        return isHeader ? (
          <th
            // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered cells
            key={idx}
            /*
             * 左上角同时属于表头行与表头列，但 `scope` 只能取一个值。
             * 把它当作列标题（首列其余单元格才是行标题），
             * 避免把真正的列标题误标成行标题。
             */
            scope={
              isRowHeaderColumn && idx === 0 && !isHeaderRow ? "row" : "col"
            }
            className={className}
          >
            <RichText rich_text={cell} />
          </th>
        ) : (
          <td
            // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered cells
            key={idx}
            className={className}
          >
            <RichText rich_text={cell} />
          </td>
        );
      })}
    </tr>
  );
}
