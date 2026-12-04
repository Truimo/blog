/**
 * 友链使用首字标记，不加载第三方头像。
 *
 * 远程头像常有透明图、白底占位或防盗链页面，亮度与尺寸很难统一。
 * 这个标记只承担辨识，不抢站名的主层级。
 */
export function FriendAvatar({ name }: { name: string }) {
  return (
    <span className="friend-avatar" aria-hidden="true" title={name}>
      {initials(name)}
    </span>
  );
}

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
