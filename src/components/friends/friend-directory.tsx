import { FriendAvatar } from "@/components/client/friend-avatar";
import type { Friend } from "@/types";

export function FriendDirectory({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return (
      <p className="border-t border-separator py-12 text-callout text-ink-secondary">
        友链正在整理中。
      </p>
    );
  }

  return (
    <ul className="grid border-t border-separator md:grid-cols-2 md:gap-x-10">
      {friends.map((friend) => (
        <FriendEntry friend={friend} key={friend.link} />
      ))}
    </ul>
  );
}

function FriendEntry({ friend }: { friend: Friend }) {
  return (
    <li className="border-b border-separator">
      <a
        className="group flex min-h-18 items-center gap-3.5 py-3.5 transition-colors focus-visible:bg-surface/70"
        href={friend.link}
        rel="noopener noreferrer"
        target="_blank"
      >
        <FriendAvatar name={friend.name} src={friend.avatar} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2 font-medium text-body text-ink transition-colors group-hover:text-link-hover">
            <span className="min-w-0 truncate">{friend.name}</span>
            <span aria-hidden="true" className="text-caption text-ink-tertiary">
              ↗
            </span>
          </span>
          <span className="mt-0.5 block truncate font-mono text-[0.75rem] text-ink-tertiary">
            {siteLabel(friend.link)}
          </span>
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
