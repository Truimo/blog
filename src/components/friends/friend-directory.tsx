import { FriendAvatar } from "@/components/client/friend-avatar";
import type { Friend } from "@/types";

export function FriendDirectory({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return (
      <p className="rounded-[0.875rem] border border-separator bg-surface-raised px-6 py-12 text-center text-callout text-ink-secondary">
        友链正在整理中。
      </p>
    );
  }

  return (
    <ul className="friend-grid">
      {friends.map((friend, index) => (
        <FriendEntry featured={index === 0} friend={friend} key={friend.link} />
      ))}
    </ul>
  );
}

function FriendEntry({
  friend,
  featured,
}: {
  friend: Friend;
  featured: boolean;
}) {
  return (
    <li className={featured ? "friend-grid__featured" : undefined}>
      <a
        className={`friend-card group${featured ? " friend-card--featured" : ""}`}
        href={friend.link}
        rel="noopener noreferrer"
        target="_blank"
      >
        <FriendAvatar name={friend.name} />
        <span
          className={
            featured
              ? "min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-baseline sm:gap-10"
              : "min-w-0 flex-1"
          }
        >
          <span className="block min-w-0">
            <span className="flex items-baseline gap-2 font-semibold text-[1rem] text-ink transition-colors group-hover:text-link-hover">
              <span className="min-w-0 truncate">{friend.name}</span>
            </span>
            <span className="mt-1 block truncate font-mono text-[0.75rem] text-ink-tertiary">
              {siteLabel(friend.link)}
            </span>
          </span>
          {featured && (
            <span className="mt-3 block max-w-[34rem] sm:mt-0">
              <span className="block text-pretty text-[0.875rem] text-ink-secondary leading-[1.6]">
                长期记录技术、阅读与日常的个人博客，更新稳定，适合从最近的一篇文章开始读。
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-accent transition-transform group-hover:translate-x-0.5">
                访问站点
                <span aria-hidden="true" className="text-[0.8125rem]">
                  ↗
                </span>
              </span>
            </span>
          )}
          <span className="sr-only">（在新标签页打开）</span>
        </span>
      </a>
    </li>
  );
}

function siteLabel(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}
