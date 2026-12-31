"use client";

import { useEffect, useId, useState } from "react";

/**
 * Renders a Mermaid diagram on the client. The raw code is rendered first as a
 * fallback and replaced with the rendered SVG once mermaid loads.
 *
 * 跟随系统深浅：这里不是只在挂载时读一次 `matchMedia`，而是订阅它的变化。
 * 否则用户切到深色后，图表会一直停在浅色主题（深底上的框图完全看不清）。
 */
export function Mermaid({ code }: { code: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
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
          securityLevel: "strict",
          theme: currentTheme,
          look: "handDrawn",
        });
        const { svg } = await mermaid.render(
          `mermaid-${instanceId}-${ticket}`,
          code,
        );
        // 主题可能在渲染期间被切换，旧的这次结果直接丢弃，避免闪回
        if (cancelled || ticket !== seq) return;
        setFailed(false);
        setSvg(svg);
      } catch {
        if (!cancelled && ticket === seq) {
          setFailed(true);
          setSvg(null);
        }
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
  }, [code, instanceId]);

  return (
    <figure className="my-6">
      <section
        className="mermaid-canvas scroll-thin overflow-x-auto"
        aria-busy={svg === null && !failed}
        // 图表可横向滚动，键盘用户需要能聚焦后用方向键滚动。
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 可滚动图表需要键盘访问
        tabIndex={0}
        aria-label={
          failed
            ? "Mermaid 图表渲染失败，以下为原始代码"
            : "Mermaid 图表，可用方向键横向滚动"
        }
      >
        {svg === null ? (
          <pre className="mermaid-source">{code}</pre>
        ) : (
          <div
            role="img"
            aria-label="Mermaid 图表"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: mermaid-generated SVG
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      </section>
      {failed && (
        <figcaption className="mt-2 text-caption text-ink-secondary">
          图表渲染失败，已显示原始 Mermaid 源码。
        </figcaption>
      )}
    </figure>
  );
}
