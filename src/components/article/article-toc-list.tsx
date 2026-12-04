import { clsxm } from "@/lib/utils";
import type { TocNode } from "./article-toc-utils";

export function TocList({
  nodes,
  variant,
  activeId,
}: {
  nodes: TocNode[];
  variant: "rail" | "mobile";
  activeId?: string;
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
          >
            {node.text}
          </a>
          {node.children.length > 0 && (
            <ol
              className={
                variant === "rail" ? "article-toc__sublist" : undefined
              }
            >
              {node.children.map((child) => (
                <li
                  className={
                    variant === "mobile"
                      ? "article-toc-mobile__sublist"
                      : undefined
                  }
                  key={child.id}
                >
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
