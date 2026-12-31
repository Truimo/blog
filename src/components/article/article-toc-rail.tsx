"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TocItem } from "@/components/notion/outline";
import { TocList } from "./article-toc-list";
import { MIN_TOC_ITEMS, nestToc } from "./article-toc-utils";

export function ArticleToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string | undefined>(items[0]?.id);
  const navRef = useRef<HTMLElement>(null);
  const labelId = useId();

  useEffect(() => {
    if (items.length < MIN_TOC_ITEMS) return;
    // Activity 会将离开的文章页以 display: none 保活在文档中；
    // 必须限定在当前 ArticleFrame 内查找标题，避免命中隐藏文章里的同名锚点。
    const frame = navRef.current?.closest(".article-frame") ?? document;
    const headings = items
      .map((item) =>
        frame.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`),
      )
      .filter((heading): heading is HTMLElement => heading !== null);
    if (headings.length === 0) return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        }

        if (visible.size > 0) {
          const [id] = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
          setActiveId(id);
          return;
        }

        const passed = headings
          .filter((heading) => heading.getBoundingClientRect().top < 120)
          .at(-1);
        setActiveId(passed ? passed.id : headings[0].id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );

    for (const heading of headings) observer.observe(heading);
    return () => observer.disconnect();
  }, [items]);

  if (items.length < MIN_TOC_ITEMS) return null;

  return (
    <nav ref={navRef} aria-labelledby={labelId} className="article-toc">
      <p className="article-toc__label" id={labelId}>
        本文目录
      </p>
      <TocList
        activeId={activeId}
        nodes={nestToc(items)}
        onSelect={setActiveId}
        variant="rail"
      />
    </nav>
  );
}
