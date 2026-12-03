import type { ReactNode } from "react";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

/** Notion 段落：块之间靠纵向节奏分隔，行高来自 body 的 1.75 */
export function BlockWrapper({
  children,
  className,
  color,
}: {
  children?: ReactNode;
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={clsxm("py-1.5 leading-[1.75]", className, colorClass(color))}
    >
      {children}
    </div>
  );
}

export function InlineBlock({
  children,
  className,
  color,
}: {
  children?: ReactNode;
  className?: string;
  color?: string;
}) {
  return (
    <p
      className={clsxm(
        "break-words py-1.5 leading-[1.75]",
        className,
        colorClass(color),
      )}
    >
      {children}
    </p>
  );
}
