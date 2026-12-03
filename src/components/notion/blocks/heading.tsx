import type { Heading1BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { RichText } from "@/components/notion/rich-text";
import { colorClass } from "@/lib/colors";
import { clsxm } from "@/lib/utils";

export interface HeadingContent {
  rich_text: Heading1BlockObjectResponse["heading_1"]["rich_text"];
  color: Heading1BlockObjectResponse["heading_1"]["color"];
  is_toggleable: boolean;
}

/**
 * Notion 的 heading_1…4 直接当标签会跳级：文章标题是页面唯一的 `h1`，
 * 若正文首个标题是 heading_2，标签就成了 `h3`，读屏大纲里断了一层。
 *
 * 因此分级在 `notion-renderer.tsx` 里按整篇文档算好（最小的那一级落到 `h2`，
 * 之后最多只允许往下走一级），这里只负责把算好的层级渲染出来。
 * 字号跟层级走：一篇最深只到 heading_2 的文章，它的顶层标题就该是 24px。
 */
const SIZE_CLASS = {
  2: "mt-10 mb-3 font-bold text-ink text-title-2 leading-8",
  3: "mt-8 mb-2 font-semibold text-ink text-title-3 leading-7",
  4: "mt-6 mb-1.5 font-semibold text-ink text-body leading-snug",
  5: "mt-5 mb-1 font-semibold text-ink text-callout leading-snug",
} as const;

export type HeadingLevel = keyof typeof SIZE_CLASS;

/** 标题文本转成稳定锚点：中文保留（`#中文标题` 可用），空白变连字符 */
export function headingId(
  richText: HeadingContent["rich_text"],
): string | undefined {
  const text = richText
    .map((item) => item.plain_text)
    .join("")
    .trim();
  if (text === "") return undefined;
  const slug = text
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "");
  return slug === "" ? undefined : slug;
}

export function Heading({
  content,
  level,
  children,
}: {
  content: HeadingContent;
  level: HeadingLevel;
  children?: ReactNode;
}) {
  const Tag = `h${level}` as const as "h2" | "h3" | "h4" | "h5";
  const id = headingId(content.rich_text);
  const heading = (
    <Tag
      className={clsxm(
        "group/heading",
        SIZE_CLASS[level],
        colorClass(content.color),
      )}
      id={id}
    >
      <RichText rich_text={content.rich_text} />
      {id && (
        // 锚点不是句中链接，不适用 WCAG 2.5.8 的行内例外，因此把命中区做到
        // 至少 24×24（2.5.8 AA 下限），而不是只围住那个「#」字形。
        <a
          className="ml-1 inline-flex min-h-6 min-w-6 items-center justify-center align-middle text-ink-secondary no-underline opacity-0 transition-opacity focus-visible:opacity-100 group-hover/heading:opacity-100"
          href={`#${id}`}
          aria-label="这一节的锚点链接"
        >
          #
        </a>
      )}
    </Tag>
  );

  if (!content.is_toggleable) {
    return (
      <>
        {heading}
        {children}
      </>
    );
  }
  // 标题移到 <summary> 外面：放进 summary 会让 JAWS / TalkBack 漏读这些标题
  return (
    <details className="my-1">
      <summary className="cursor-pointer text-callout text-ink-secondary">
        折叠内容
      </summary>
      {heading}
      {children}
    </details>
  );
}
