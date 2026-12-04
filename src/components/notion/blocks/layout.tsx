import type { ReactNode } from "react";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

/** Notion 块：只负责底色，纵向节奏交给文章正文。 */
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
    <div className={clsxm("leading-[1.8]", className, colorClass(color))}>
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
        "break-words leading-[1.8]",
        className,
        colorClass(color),
      )}
    >
      {children}
    </p>
  );
}
