import { FriendAvatar } from "@/components/client/friend-avatar";
import type { Friend } from "@/types";

export function FriendDirectory({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return (
      <p className="border-separator border-t py-12 text-callout text-ink-secondary">
        友链正在整理中。
      </p>
    );
  }

  return (
    <ul className="border-separator border-t">
      {friends.map((friend) => (
        <FriendEntry friend={friend} key={friend.link} />
      ))}
    </ul>
  );
}

function FriendEntry({ friend }: { friend: Friend }) {
  return (
    <li className="border-separator border-b">
      <a
        className="group -mx-3 flex min-h-20 items-center gap-4 rounded-lg px-3 py-4 transition-colors hover:bg-surface/70 focus-visible:bg-surface/70 sm:gap-5"
        href={friend.link}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="shrink-0">
          <FriendAvatar name={friend.name} src={friend.avatar} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 font-medium text-body text-ink transition-colors group-hover:text-link">
            <span className="min-w-0 truncate">{friend.name}</span>
            <span aria-hidden="true" className="text-ink-secondary">
              ↗
            </span>
          </span>
          <span className="mt-0.5 block truncate text-caption text-ink-secondary">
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
