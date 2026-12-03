"use client";

import { useEffect, useRef } from "react";

/**
 * Lazily highlights code with Shiki on the client. Renders a plain fallback
 * first so the page works without JavaScript or before hydration.
 */
export function CodeHighlighter({
  lang,
  text,
}: {
  lang?: string;
  text: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const language = (lang ?? "text").toUpperCase();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let cancelled = false;

    (async () => {
      try {
        const { createHighlighterCoreSync, createJavaScriptRegexEngine } =
          await import("shiki");
        const { bundledLanguages } = await import("shiki/langs");
        const githubDark = (await import("shiki/themes/github-dark.mjs"))
          .default;
        const githubLight = (await import("shiki/themes/github-light.mjs"))
          .default;
        if (cancelled) return;

        const highlighter = createHighlighterCoreSync({
          engine: createJavaScriptRegexEngine({ forgiving: true }),
          themes: [githubDark, githubLight],
          langs: [],
        });

        const language =
          lang && lang in bundledLanguages ? lang : ("text" as const);
        if (!highlighter.getLoadedLanguages().includes(language)) {
          const loader =
            bundledLanguages[language as keyof typeof bundledLanguages];
          if (loader) await highlighter.loadLanguage(await loader());
        }
        if (cancelled) return;

        const html = highlighter.codeToHtml(text, {
          lang: language,
          themes: { light: "github-light", dark: "github-dark" },
          /*
           * github-light 的注释/关键字/变量/标签色压在代码卡片底上不到 4.5:1，
           * github-dark 的注释色也是（同一个 #6a737d 两边共用，深色下只有 3.04）。
           * 只替换这几个不达标的色值，其余完整沿用主题。
           *
           * 两个必须记住的细节（实测）：键要用小写（Shiki 内部按小写查找），
           * 而且必须按主题名分组——写成平铺的单个 map 虽然不报错，但只有一个主题会生效。
           */
          colorReplacements: {
            "github-light": {
              "#6a737d": "#57606a", // 注释 4.22 → 5.41
              "#d73a49": "#c03444", // 关键字 4.01 → 4.66
              "#e36209": "#a24308", // 变量 3.06 → 5.32
              "#22863a": "#19722f", // 标签 4.05 → 5.10
            },
            "github-dark": {
              "#6a737d": "#8b949e", // 注释 3.40 → 5.32
            },
          },
        });

        const target = node.querySelector("pre");
        if (target && !cancelled) {
          // Shiki 生成的 pre 不带焦点语义，替换后补回
          const wrapper = document.createElement("div");
          wrapper.innerHTML = html;
          const next = wrapper.querySelector("pre");
          if (next) {
            next.tabIndex = 0;
            next.setAttribute("aria-label", "代码块，可用方向键横向滚动");
          }
          target.replaceWith(...wrapper.childNodes);
        }
      } catch {
        // Keep the plain fallback markup.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [lang, text]);

  return (
    <div className="code-card">
      <div className="language-tip">
        <span aria-hidden="true">{language}</span>
      </div>
      <div
        ref={ref}
        className="scroll-thin overflow-auto"
        style={{ scrollbarGutter: "stable" }}
      >
        {/*
          保留 tabindex：代码块是可横向滚动的区域，键盘用户必须能聚焦后用方向键滚动；
          biome 规则默认把 pre 归为非交互元素，这里是经裁定的例外。
        */}
        {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: pre 无隐式角色，aria-label 为其提供可访问名 */}
        <pre
          className="shiki"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: 可滚动代码块需要键盘横向滚动
          tabIndex={0}
          aria-label="代码块，可用方向键横向滚动"
        >
          <code>{text}</code>
        </pre>
      </div>
    </div>
  );
}
