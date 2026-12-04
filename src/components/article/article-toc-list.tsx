import { clsxm } from "@/lib/utils";
import type { TocNode } from "./article-toc-utils";

export function TocList({
  nodes,
  variant,
  activeId,
  onSelect,
}: {
  nodes: TocNode[];
  variant: "rail" | "mobile";
  activeId?: string;
  onSelect?: (id: string) => void;
}) {
  const linkClass =
    variant === "rail" ? "article-toc__link" : "article-toc-mobile__link";

  return (
    <ol className={variant === "rail" ? "article-toc__list" : undefined}>
      {nodes.map((node) => (
        <li key={node.id}>
          <a
            aria-current={activeId === node.id ? "location" : undefined}
            className={clsxm(linkClass)}
            href={`#${node.id}`}
            onClick={onSelect ? () => onSelect(node.id) : undefined}
          >
            {node.text}
          </a>
          {node.children.length > 0 && (
            <ol
              className={
                variant === "rail"
                  ? "article-toc__sublist"
                  : "article-toc-mobile__sublist"
              }
            >
              {node.children.map((child) => (
                <li key={child.id}>
                  <a
                    aria-current={
                      activeId === child.id ? "location" : undefined
                    }
                    className={clsxm(
                      linkClass,
                      variant === "rail"
                        ? "article-toc__link--nested"
                        : "article-toc-mobile__link--nested",
                    )}
                    href={`#${child.id}`}
                    onClick={onSelect ? () => onSelect(child.id) : undefined}
                  >
                    {child.text}
                  </a>
                </li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ol>
  );
}
