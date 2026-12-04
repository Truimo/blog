import type { EquationBlockObjectResponse } from "@notionhq/client/build/src/api-endpoints.js";
import katex from "katex";
import { BlockWrapper } from "@/components/notion/blocks/layout";

export function EquationBlock({
  block,
}: {
  block: EquationBlockObjectResponse;
}) {
  let html: string | null = null;
  try {
    html = katex.renderToString(block.equation.expression, {
      throwOnError: false,
      displayMode: true,
      strict: "ignore",
    });
  } catch {
    html = null;
  }
  return (
    <BlockWrapper className="my-5 py-3 text-center">
      <section
        className="scroll-thin overflow-x-auto"
        aria-label="公式，可用方向键横向滚动"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 可滚动公式需要键盘访问
        tabIndex={0}
      >
        {html === null ? (
          <pre className="min-w-max px-2 text-left font-mono text-caption text-ink-secondary">
            {block.equation.expression}
          </pre>
        ) : (
          <div
            className="min-w-max px-2"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: katex-generated markup
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </section>
    </BlockWrapper>
  );
}
