import type {
  EquationRichTextItemResponse,
  MentionRichTextItemResponse,
  RichTextItemResponse,
  RichTextItemResponseCommon,
  TextRichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints.js";
import type { ReactNode } from "react";
import { renderKatexToString } from "@/components/notion/katex-math";
import { textAnnotationClasses, textColorClass } from "@/lib/colors";
import { safeHref } from "@/lib/url";
import { clsxm } from "@/lib/utils";

export function RichText({ rich_text }: { rich_text: RichTextItemResponse[] }) {
  return (
    <>
      {rich_text.map((item, idx) => {
        if (item.type === "text") {
          // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered rich text
          return <Text key={idx} text={item} />;
        }
        if (item.type === "equation") {
          // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered rich text
          return <InlineEquation key={idx} equation={item} />;
        }
        // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered rich text
        return <Mention key={idx} mention={item} />;
      })}
    </>
  );
}

function Text({
  text,
}: {
  text: TextRichTextItemResponse & RichTextItemResponseCommon;
}) {
  const cls = clsxm(
    textAnnotationClasses(text.annotations),
    textColorClass(text.annotations),
  );
  const href = text.text.link ? safeHref(text.text.link.url) : undefined;

  if (href) {
    return (
      <a
        className={clsxm(
          cls,
          "underline decoration-current/40 underline-offset-2 hover:decoration-current",
        )}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        <AnnotatedText annotations={text.annotations}>
          {text.text.content}
        </AnnotatedText>
        <span className="sr-only">（在新标签页打开）</span>
      </a>
    );
  }

  return (
    <AnnotatedText annotations={text.annotations} className={cls}>
      {text.text.content}
    </AnnotatedText>
  );
}

/**
 * Notion 的粗体/斜体/删除线/行内代码是语义，不只是样式。
 * 保留样式类，同时换成对应的原生元素，读屏才能正确强调与省略。
 */
function AnnotatedText({
  annotations,
  className,
  children,
}: {
  annotations: RichTextItemResponseCommon["annotations"];
  className?: string;
  children: ReactNode;
}) {
  let node: ReactNode = children;
  if (annotations.code) node = <code>{node}</code>;
  if (annotations.strikethrough) node = <del>{node}</del>;
  if (annotations.underline) node = <u>{node}</u>;
  if (annotations.italic) node = <em>{node}</em>;
  if (annotations.bold) node = <strong>{node}</strong>;
  return className ? <span className={className}>{node}</span> : node;
}

function Mention({
  mention,
}: {
  mention: MentionRichTextItemResponse & RichTextItemResponseCommon;
}) {
  const m = mention.mention;
  const cls = clsxm(
    textAnnotationClasses(mention.annotations),
    textColorClass(mention.annotations),
  );

  if (m.type === "custom_emoji") {
    const emojiSrc = safeHref(m.custom_emoji.url);
    if (!emojiSrc) return null;
    return (
      // biome-ignore lint/performance/noImgElement: tiny inline custom emoji
      <img
        className="notion-inline-icon inline-block object-contain"
        style={{ width: "1em", height: "1em" }}
        src={emojiSrc}
        alt={m.custom_emoji.name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }

  // All other mentions (user/date/page/database/link_preview/…) carry a
  // plain_text fallback; link it when an href exists.
  const href = mention.href ? safeHref(mention.href) : undefined;
  if (href) {
    const isExternal = /^https?:\/\//i.test(href);
    return (
      <a
        className={clsxm(
          cls,
          "underline decoration-current/40 underline-offset-2 hover:decoration-current",
        )}
        href={href}
        rel={isExternal ? "noopener noreferrer" : undefined}
        target={isExternal ? "_blank" : undefined}
      >
        <AnnotatedText annotations={mention.annotations}>
          {mention.plain_text}
        </AnnotatedText>
        {isExternal && <span className="sr-only">（在新标签页打开）</span>}
      </a>
    );
  }
  return (
    <AnnotatedText annotations={mention.annotations} className={cls}>
      {mention.plain_text}
    </AnnotatedText>
  );
}

function InlineEquation({
  equation,
}: {
  equation: EquationRichTextItemResponse & RichTextItemResponseCommon;
}) {
  const html = renderKatexToString(equation.equation.expression, false);
  if (html === null) {
    return (
      <code
        className={clsxm("font-mono", textColorClass(equation.annotations))}
      >
        {equation.equation.expression}
      </code>
    );
  }
  return (
    <span
      className={textColorClass(equation.annotations)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: katex-generated markup
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
