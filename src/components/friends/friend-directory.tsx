import type { Friend } from "@/types";

export function FriendDirectory({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return <p className="empty-note">友链正在整理中。</p>;
  }

  return (
    <ul className="friends-list">
      {friends.map((friend) => (
        <li className="friends-list__item" key={friend.link}>
          <a
            className="friends-list__link"
            href={friend.link}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="friends-list__body">
              <span className="friends-list__name">{friend.name}</span>
              <span className="friends-list__host">
                {siteLabel(friend.link)}
              </span>
            </span>
            <span className="sr-only">（在新标签页打开）</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function siteLabel(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}
