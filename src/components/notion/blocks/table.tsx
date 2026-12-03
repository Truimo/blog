import type { TableRowBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";

export function Table({ children }: { children?: ReactNode }) {
  return (
    <div className="scroll-thin my-5 overflow-x-auto rounded-lg border border-separator">
      <table className="w-full table-auto border-collapse text-callout">
        <tbody>{children}</tbody>
      </table>
    </div>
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
          ? "border-separator border-b px-3 py-2.5 text-left font-semibold text-ink"
          : "border-separator border-b px-3 py-2.5 text-ink-secondary align-top";
        return isHeader ? (
          <th
            // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered cells
            key={idx}
            scope={isRowHeaderColumn && idx === 0 ? "row" : "col"}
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
