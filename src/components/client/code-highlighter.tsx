"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { clsxm } from "@/lib/utils";

type Highlighter = Awaited<ReturnType<typeof createHighlighter>>;

let highlighterPromise: Promise<Highlighter> | null = null;

async function createHighlighter() {
  const { createHighlighterCoreSync, createJavaScriptRegexEngine } =
    await import("shiki");
  const githubDark = (await import("shiki/themes/github-dark.mjs")).default;
  const githubLight = (await import("shiki/themes/github-light.mjs")).default;

  return createHighlighterCoreSync({
    engine: createJavaScriptRegexEngine({ forgiving: true }),
    themes: [githubLight, githubDark],
    langs: [],
  });
}

function getHighlighter() {
  highlighterPromise ??= createHighlighter().catch((err) => {
    highlighterPromise = null;
    throw err;
  });
  return highlighterPromise;
}

const NOTION_LANGUAGE_MAP: Record<string, string> = {
  "plain text": "text",
  "visual basic": "vb",
  assembly: "asm",
  webassembly: "wasm",
  markup: "html",
  "java/c/c++/c#": "c",
};

function normalizeLanguage(lang?: string): string | undefined {
  if (!lang) return undefined;
  const lower = lang.trim().toLowerCase();
  if (!lower) return undefined;
  return NOTION_LANGUAGE_MAP[lower] ?? lower;
}

function languageLabel(lang?: string) {
  const normalized = normalizeLanguage(lang);
  if (!normalized || normalized === "text") return "TEXT";
  return normalized.toUpperCase();
}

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
  const language = languageLabel(lang);

  useEffect(() => {
    let cancelled = false;
    setHtml(null);

    (async () => {
      try {
        const { bundledLanguages } = await import("shiki/langs");
        if (cancelled) return;

        const highlighter = await getHighlighter();
        const normalized = normalizeLanguage(lang);
        const resolvedLanguage =
          normalized && normalized in bundledLanguages
            ? normalized
            : ("text" as const);
        if (!highlighter.getLoadedLanguages().includes(resolvedLanguage)) {
          const loader =
            bundledLanguages[resolvedLanguage as keyof typeof bundledLanguages];
          if (loader) await highlighter.loadLanguage(await loader());
        }
        if (cancelled) return;

        const html = highlighter.codeToHtml(text, {
          lang: resolvedLanguage,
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
      await copyText(text);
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
    <figure className="code-card">
      <figcaption className="font-sans text-[0.6875rem]">
        <span className="text-code-label" aria-hidden="true">
          {language}
        </span>
        <button
          type="button"
          onClick={copy}
          className={clsxm(
            "inline-flex min-h-8 items-center px-1 text-[0.6875rem] transition-colors",
            copied ? "text-accent" : "text-code-label hover:text-code-ink",
          )}
          aria-label={copied ? "代码已复制，再次复制" : "复制代码"}
        >
          {copied ? "已复制" : "复制"}
        </button>
      </figcaption>
      <section
        className="scroll-thin overflow-auto"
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
