/**
 * 友链头像使用统一的字母/首字标记，而不是加载各家远程头像。
 *
 * 外链图片可能返回透明图、白底占位或防盗链页面，放在同一列里会
 * 出现亮度、圆角与尺寸都不一致的空白块。这里用一个可预测的
 * 40px 字符标记，既保留名单的辨识度，也不把第三方请求带进阅读页。
 */
export function FriendAvatar({ src, name }: { src: string; name: string }) {
  return (
    <span
      className="flex size-10 shrink-0 items-center justify-center rounded-[2px] bg-surface-sunken font-mono font-semibold text-ink-secondary text-[0.75rem] tracking-[0.03em] ring-1 ring-separator"
      aria-hidden="true"
      title={src ? undefined : name}
    >
      {initials(name)}
    </span>
  );
}

/** 中日韩取首字，拉丁取前两个词的首字母，单词名取前两个字符。 */
function initials(name: string): string {
  const trimmed = name.trim();
  if (trimmed === "") return "?";
  if (/[\u3400-\u9fff]/u.test(trimmed)) return trimmed.slice(0, 1);

  const words = trimmed.split(/[\s_-]+/u).filter(Boolean);
  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word.slice(0, 1))
      .join("")
      .toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}
