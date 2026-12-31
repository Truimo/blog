import "katex/dist/katex.min.css";
import katex from "katex";

export function renderKatexToString(
  expression: string,
  displayMode: boolean,
): string | null {
  try {
    return katex.renderToString(expression, {
      throwOnError: false,
      displayMode,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return null;
  }
}
