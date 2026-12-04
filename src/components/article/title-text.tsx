import { Fragment } from "react";

/**
 * 中文标题按词断行，而不是按单字断行。
 *
 * 浏览器默认允许在两个汉字之间任意换行，容易把“以及”“结束”这类词拆到两行。
 * `Intl.Segmenter` 先按中文词切分，再把每个词包进不可断行片段；词与词之间
 * 用 `<wbr>` 提供合法断点。英文与数字仍按自己的词边界处理。
 */
const segmenter = new Intl.Segmenter("zh", { granularity: "word" });

export function TitleText({ text }: { text: string }) {
  return (
    <>
      {[...segmenter.segment(text)].map((part) => {
        const value = part.segment;
        if (value.trim() === "") {
          return <Fragment key={`space-${part.index}`}>{value}</Fragment>;
        }
        return (
          <Fragment key={`${part.index}-${value}`}>
            <span className="whitespace-nowrap">{value}</span>
            <wbr />
          </Fragment>
        );
      })}
    </>
  );
}
