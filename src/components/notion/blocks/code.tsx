import type { CodeBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { CodeCopyButton } from "@/components/client/code-copy-button";
import { Mermaid } from "@/components/client/mermaid";
import { BlockWrapper, InlineBlock } from "@/components/notion/blocks/layout";
import { RichText } from "@/components/notion/rich-text";
import { highlightCode, languageLabel } from "@/lib/shiki";

export async function Code({ block }: { block: CodeBlockObjectResponse }) {
  const text = block.code.rich_text.map((t) => t.plain_text).join("");
  const caption = block.code.caption.length > 0 && (
    <InlineBlock className="mt-1.5 text-caption text-ink-secondary">
      <RichText rich_text={block.code.caption} />
    </InlineBlock>
  );

  if (block.code.language === "mermaid") {
    return (
      <BlockWrapper className="py-0">
        <Mermaid code={text} />
        {caption}
      </BlockWrapper>
    );
  }

  const language = languageLabel(block.code.language);
  const html = await highlightCode(text, block.code.language);

  return (
    <BlockWrapper className="py-0">
      <figure className="code-card">
        <figcaption className="font-sans text-[0.6875rem]">
          <span className="text-code-label" aria-hidden="true">
            {language}
          </span>
          <CodeCopyButton text={text} />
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
      </figure>
      {caption}
    </BlockWrapper>
  );
}
