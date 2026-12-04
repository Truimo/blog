"use client";

import { useEffect, useRef, useState } from "react";
import { clsxm } from "@/lib/utils";

/**
 * 先在服务端输出可读的纯文本代码，再在客户端按需加载 Shiki 着色。
 * 复制按钮不依赖高亮是否成功；失败时仍可复制原始文本。
 */
export function CodeHighlighter({
  lang,
  text,
}: {
  lang?: string;
  text: string;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [html, setHtml] = useState<string | null>(null);
  const language = (lang ?? "text").toUpperCase();

  useEffect(() => {
    let cancelled = false;
    setHtml(null);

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
           * 只修正主题里压在代码卡片底上对比度不足的几个颜色：
           * 注释、关键字、变量与标签。其余颜色沿用 GitHub 主题。
           */
          colorReplacements: {
            "github-light": {
              "#6a737d": "#57606a",
              "#d73a49": "#c03444",
              "#e36209": "#a24308",
              "#22863a": "#19722f",
            },
            "github-dark": {
              "#6a737d": "#8b949e",
            },
          },
        });

        if (!cancelled) setHtml(html);
      } catch {
        // 保留原始纯文本回退。
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [lang, text]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        fallbackCopy(text);
      }
      setCopied(true);
      setMessage("代码已复制到剪贴板");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setCopied(false);
        setMessage("");
      }, 2000);
    } catch {
      setCopied(false);
      setMessage("复制失败，请手动选择代码复制");
    }
  };

  return (
    <figure className="code-card my-6">
      <figcaption className="mb-3 flex items-center justify-between gap-4 border-separator/70 border-b pb-3 font-sans text-[0.6875rem] text-ink-secondary">
        <span className="min-w-0 flex-1 font-medium tracking-[0.12em]">
          {language}
        </span>
        <button
          type="button"
          onClick={copy}
          className={clsxm(
            "inline-flex min-h-11 min-w-16 items-center justify-center rounded-md border px-3 text-caption transition-colors",
            copied
              ? "border-link/60 text-link"
              : "border-separator text-ink-secondary hover:border-link hover:text-link-hover",
          )}
          aria-label={copied ? "代码已复制，再次复制" : "复制代码"}
        >
          {copied ? "已复制" : "复制"}
        </button>
      </figcaption>
      <section
        className="scroll-thin overflow-auto focus-visible:rounded-sm"
        aria-label={`${language} 代码块，可用方向键横向滚动`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 可滚动代码块需要键盘访问
        tabIndex={0}
        style={{ scrollbarGutter: "stable" }}
      >
        {html === null ? (
          <pre className="shiki">
            <code>{text}</code>
          </pre>
        ) : (
          <div
            // biome-ignore lint/security/noDangerouslySetInnerHtml: shiki-generated markup
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </section>
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </figure>
  );
}

function fallbackCopy(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  textarea.remove();
  if (!ok) throw new Error("copy failed");
}
