import type { Block } from "@/types";

const CJK =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const CJK_SINGLE =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

function stringsInBlock(block: Block): { prose: string[]; code: string[] } {
  const prose: string[] = [];
  const code: string[] = [];

  const addRichText = (richText: { plain_text: string }[]) => {
    prose.push(richText.map((item) => item.plain_text).join(""));
  };
  const addCaption = (caption: { plain_text: string }[]) => {
    if (caption.length > 0) addRichText(caption);
  };

  switch (block.type) {
    case "paragraph":
      addRichText(block.paragraph.rich_text);
      break;
    case "heading_1":
      addRichText(block.heading_1.rich_text);
      break;
    case "heading_2":
      addRichText(block.heading_2.rich_text);
      break;
    case "heading_3":
      addRichText(block.heading_3.rich_text);
      break;
    case "heading_4":
      addRichText(block.heading_4.rich_text);
      break;
    case "bulleted_list_item":
      addRichText(block.bulleted_list_item.rich_text);
      break;
    case "numbered_list_item":
      addRichText(block.numbered_list_item.rich_text);
      break;
    case "quote":
      addRichText(block.quote.rich_text);
      break;
    case "callout":
      addRichText(block.callout.rich_text);
      break;
    case "toggle":
      addRichText(block.toggle.rich_text);
      break;
    case "to_do":
      addRichText(block.to_do.rich_text);
      break;
    case "code":
      code.push(block.code.rich_text.map((item) => item.plain_text).join(""));
      addCaption(block.code.caption);
      break;
    case "equation":
      prose.push(block.equation.expression);
      break;
    case "table_row":
      for (const cell of block.table_row.cells) addRichText(cell);
      break;
    case "image":
      addCaption(block.image.caption);
      break;
    case "video":
      addCaption(block.video.caption);
      break;
    case "audio":
      addCaption(block.audio.caption);
      break;
    case "file":
      addCaption(block.file.caption);
      break;
    case "pdf":
      addCaption(block.pdf.caption);
      break;
    case "bookmark":
      addCaption(block.bookmark.caption);
      break;
    case "embed":
      addCaption(block.embed.caption);
      break;
    default:
      break;
  }

  return { prose, code };
}

/**
 * 纯内容估算，不读时间、不发请求，因此可以留在静态路径里。
 * 中文按 400 字/分钟，英文按 220 词/分钟，代码按 800 字符/分钟。
 */
export function readingMinutes(blocks: Block[]): number {
  let prose = "";
  let codeChars = 0;

  const walk = (list: Block[]) => {
    for (const block of list) {
      const content = stringsInBlock(block);
      prose += `${content.prose.join(" ")} `;
      for (const item of content.code) codeChars += item.trim().length;
      if (block.has_children && block.children) walk(block.children);
    }
  };
  walk(blocks);

  const cjkChars = (prose.match(CJK) ?? []).length;
  const latinWords = prose
    .replace(CJK, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0 && !CJK_SINGLE.test(word)).length;

  const minutes = Math.ceil(
    cjkChars / 400 + latinWords / 220 + codeChars / 800,
  );
  return Math.max(1, minutes);
}
