import "server-only";
import { cacheLife } from "next/cache";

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

export function languageLabel(lang?: string): string {
  const normalized = normalizeLanguage(lang);
  if (!normalized || normalized === "text") return "TEXT";
  return normalized.toUpperCase();
}

/**
 * 在服务端完成 Shiki 双主题语法着色并写入 Next 缓存：
 * 客户端实现零 Shiki JS/语法包下载，且首屏直出高亮结果无闪烁。
 */
export async function highlightCode(
  text: string,
  lang?: string,
): Promise<string | null> {
  "use cache";
  cacheLife("max");

  try {
    const { bundledLanguages } = await import("shiki/langs");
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

    return highlighter.codeToHtml(text, {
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
  } catch {
    return null;
  }
}
