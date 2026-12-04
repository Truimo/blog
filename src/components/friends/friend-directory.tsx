import { FriendAvatar as Avatar } from "@/components/client/friend-avatar";
import type { Friend } from "@/types";

export function FriendDirectory({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">友链正在整理</p>
        <p className="empty-state__body">名单准备好后会出现在这里。</p>
      </div>
    );
  }

  return (
    <ul className="friend-list">
      {friends.map((friend) => (
        <li key={friend.link}>
          <a
            className="friend-row"
            href={friend.link}
            rel="noopener noreferrer"
            target="_blank"
          >
            <FriendAvatar friend={friend} />
            <span className="friend-row__body">
              <span className="friend-row__name">{friend.name}</span>
              <span className="friend-row__host">{siteLabel(friend.link)}</span>
            </span>
            <ExternalMark />
            <span className="sr-only">（在新标签页打开）</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function FriendAvatar({ friend }: { friend: Friend }) {
  return <Avatar name={friend.name} src={friend.avatar} />;
}

function siteLabel(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}

function ExternalMark() {
  return (
    <svg
      aria-hidden="true"
      className="friend-row__external"
      fill="none"
      viewBox="0 0 12 12"
    >
      <path
        d="M4.5 2.5h5v5M9.5 2.5 3 9"
        stroke="currentColor"
        strokeLinecap="square"
        strokeWidth="1"
      />
    </svg>
  );
}
