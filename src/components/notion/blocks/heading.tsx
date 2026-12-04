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
  2: "mt-12 mb-3 scroll-mt-24 font-bold text-ink text-title-2 leading-8 text-balance",
  3: "mt-8 mb-2 scroll-mt-24 font-semibold text-ink text-title-3 leading-7 text-balance",
  4: "mt-6 mb-1.5 scroll-mt-24 font-semibold text-ink text-body leading-snug text-balance",
  5: "mt-5 mb-1 scroll-mt-24 font-semibold text-ink text-callout leading-snug text-balance",
} as const;

export type HeadingLevel = keyof typeof SIZE_CLASS;

/**
 * 标题文本转成稳定锚点：中文保留（`#中文标题` 可用），空白变连字符。
 *
 * 同一篇里可能出现两个同名标题（比如两个「总结」），直接用 slug 就会得到两个相同 `id`，
 * 锚点永远只跳到第一个且 HTML 不合法。因此 `used` 记已出现的 slug，重复的递增后缀。
 */
export function headingId(
  richText: HeadingContent["rich_text"],
  used?: Map<string, number>,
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
  if (slug === "") return undefined;
  if (!used) return slug;
  const seen = used.get(slug) ?? 0;
  used.set(slug, seen + 1);
  return seen === 0 ? slug : `${slug}-${seen}`;
}

export function Heading({
  content,
  level,
  id,
  children,
}: {
  content: HeadingContent;
  level: HeadingLevel;
  /** 由 `notion-renderer.tsx` 按整篇文档算好并去重后传入；不传则自行生成 */
  id?: string;
  children?: ReactNode;
}) {
  const Tag = `h${level}` as const as "h2" | "h3" | "h4" | "h5";
  const anchorId = id ?? headingId(content.rich_text);
  const headingText = content.rich_text
    .map((item) => item.plain_text)
    .join("")
    .trim();
  const anchor = anchorId && (
    // 锚点不是句中链接，不适用 WCAG 2.5.8 的行内例外，因此把命中区做到
    // 至少 24×24（2.5.8 AA 下限），而不是只围住那个「#」字形。
    <a
      className="heading-anchor ml-1.5 inline-flex min-h-6 min-w-6 items-center justify-center align-middle opacity-0 transition-opacity focus-visible:opacity-100 group-hover/heading:opacity-100"
      href={`#${anchorId}`}
      aria-label={headingText ? `${headingText}的锚点链接` : "这一节的锚点链接"}
    >
      #
    </a>
  );

  const contentNode = (
    <>
      <RichText rich_text={content.rich_text} />
      {anchor}
    </>
  );

  if (!content.is_toggleable) {
    return (
      <>
        <Tag
          className={clsxm(
            "group/heading",
            SIZE_CLASS[level],
            colorClass(content.color),
          )}
          id={anchorId}
        >
          {contentNode}
        </Tag>
        {children}
      </>
    );
  }
  /*
   * 可折叠标题：`<summary>` 只允许 phrasing content，不能嵌入 `<h2>`…`<h5>`。
   * 用带 heading role 的 span 占住读屏大纲；这是 phrasing content，既没有非法
   * 嵌套，也不会在展开后重复播放同一句标题。
   *
   * 折叠态不显示可见 `#`，避免锚链与折叠动作抢点击；标题上的 `id` 仍可被目录命中。
   */
  return (
    <details className="group my-1">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 before:content-['▸'] group-open:before:content-['▾']">
        {/* biome-ignore lint/a11y/useSemanticElements: summary only permits phrasing content */}
        <span
          className={clsxm(SIZE_CLASS[level], colorClass(content.color))}
          id={anchorId}
          role="heading"
          aria-level={level}
        >
          <RichText rich_text={content.rich_text} />
        </span>
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  );
}
