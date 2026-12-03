import type { Metadata } from "next";
import { blogLink, blogName, friends } from "@/lib/site-info";
import type { Friend } from "@/types";

export const metadata: Metadata = {
  title: "友链",
  description: `${blogName} 的友情链接`,
  alternates: { canonical: `${blogLink}/friends` },
};

export default function FriendsPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="font-bold text-ink text-title-2 md:text-display">
          朋友们
        </h1>
        <p className="mt-2 text-callout text-ink-secondary">
          海内存知己，天涯若比邻
        </p>
      </header>
      {/*
       * 用容器查询而不是视口断点：这一列在正文里可能被 `column_list` 往中间缩，
       * 按视口排会算错可用宽度，按容器排不会。
       * `@container` 必须放在外层：写在同一个 grid 上就是自己查自己，永远不命中。
       */}
      <div className="@container">
        <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @2xl:grid-cols-4 @lg:gap-4">
          {friends.map((friend) => (
            <li key={friend.link}>
              <Item friend={friend} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Item({ friend }: { friend: Friend }) {
  return (
    <a
      href={friend.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-h-11 flex-col items-center rounded-xl border border-separator bg-surface px-4 py-5 transition-colors hover:border-link focus-visible:border-link"
    >
      <span className="mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-canvas ring-1 ring-separator/60">
        {/* biome-ignore lint/performance/noImgElement: external avatars from many hosts */}
        <img
          src={friend.avatar}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-16 w-16 object-cover"
        />
      </span>
      <span className="line-clamp-2 w-full text-center text-callout text-ink leading-snug transition-colors group-hover:text-link">
        {friend.name}
      </span>
    </a>
  );
}
