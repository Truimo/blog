"use client";

import { useEffect, useRef } from "react";

/**
 * Renders a Mermaid diagram on the client. The raw code is rendered first as a
 * fallback and replaced with the rendered SVG once mermaid loads.
 *
 * 跟随系统深浅：这里不是只在挂载时读一次 `matchMedia`，而是订阅它的变化。
 * 否则用户切到深色后，图表会一直停在浅色主题（深底上的框图完全看不清）。
 */
export function Mermaid({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let cancelled = false;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    let currentTheme: "dark" | "default" = media.matches ? "dark" : "default";
    let seq = 0;

    const render = async () => {
      const ticket = ++seq;
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: currentTheme,
          look: "handDrawn",
        });
        const { svg } = await mermaid.render(
          `mermaid-${Math.random().toString(36).slice(2)}`,
          code,
        );
        // 主题可能在渲染期间被切换，旧的这次结果直接丢弃，避免闪回
        if (cancelled || ticket !== seq) return;
        node.innerHTML = svg;
      } catch {
        if (!cancelled && ticket === seq) node.textContent = code;
      }
    };

    render();

    const onChange = (event: MediaQueryListEvent) => {
      currentTheme = event.matches ? "dark" : "default";
      render();
    };
    media.addEventListener("change", onChange);

    return () => {
      cancelled = true;
      media.removeEventListener("change", onChange);
    };
  }, [code]);

  return (
    <div ref={ref} className="mermaid-canvas scroll-thin overflow-x-auto">
      {code}
    </div>
  );
}
