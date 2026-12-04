/**
 * 标题里的英文、数字与产品名不拆行；中文仍交给浏览器按正常规则断行。
 *
 * 这里刻意不使用 `Intl.Segmenter`：分词器在每个标题渲染时创建迭代器，
 * 在 React Compiler 下曾触发 Chromium 渲染进程崩溃。只保护 ASCII 词足够解决
 * “Next.js / Cache Components”被拆开的问题，同时让中文保持自然的整段排版。
 */
const ASCII_WORD = /([A-Za-z0-9][A-Za-z0-9.+#_-]*)/g;

export function TitleText({ text }: { text: string }) {
  const parts = text.split(ASCII_WORD);
  let offset = 0;

  return (
    <>
      {parts.map((part) => {
        const key = `${offset}-${part}`;
        offset += part.length;
        return part === "" ? null : /^[A-Za-z0-9]/.test(part) &&
          part.length <= 20 ? (
          <span className="whitespace-nowrap" key={key}>
            {part}
          </span>
        ) : (
          part
        );
      })}
    </>
  );
}
