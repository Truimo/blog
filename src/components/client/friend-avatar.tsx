"use client";

import { useState } from "react";

/**
 * 友链头像：优先显示站点的真实头像，加载失败时退回首字标记。
 * 首字始终在底层，图片加载成功后才覆盖，因此不会出现破图。
 */
export function FriendAvatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="friend-avatar" aria-hidden="true" title={name}>
      <span className="friend-avatar__fallback">{initials(name)}</span>
      {src && !failed && (
        // biome-ignore lint/performance/noImgElement: external avatars from many hosts
        <img
          alt=""
          decoding="async"
          height={64}
          loading="lazy"
          onError={() => setFailed(true)}
          referrerPolicy="no-referrer"
          src={src}
          width={64}
        />
      )}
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
