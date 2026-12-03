"use client";

import { useState } from "react";

/**
 * 友链头像：加载失败时退回首字母占位，而不是留一个空圆或破图框。
 * 只这一处需要浏览器事件，因此做成独立的最小客户端岛，
 * 友链页整体仍是 Server Component。
 */
export function FriendAvatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-canvas font-semibold text-ink-secondary text-title-3 ring-1 ring-separator"
        aria-hidden="true"
      >
        {firstLetter(name)}
      </span>
    );
  }

  return (
    <span className="mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-canvas ring-1 ring-separator/60">
      {/* biome-ignore lint/performance/noImgElement: external avatars from many hosts */}
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-16 w-16 object-cover"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

/** 取首字母：中日韩取首字，拉丁取首个大写字母 */
function firstLetter(name: string): string {
  const trimmed = name.trim();
  if (trimmed === "") return "?";
  return trimmed.slice(0, 1).toUpperCase();
}
