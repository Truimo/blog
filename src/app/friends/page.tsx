import type { Metadata } from "next";
import { FriendDirectory } from "@/components/friends/friend-directory";
import { blogLink, blogName, friends } from "@/lib/site-info";

export const metadata: Metadata = {
  title: "友链",
  description: `${blogName} 的友情链接`,
  alternates: { canonical: `${blogLink}/friends` },
};

export default function FriendsPage() {
  return (
    <div className="friends-page">
      <header className="friends-heading">
        <h1 className="friends-heading__title">朋友们</h1>
        <p className="friends-heading__intro">
          一些持续写作、值得常去看看的站点。名单不长，都是会再点开的地址。
        </p>
      </header>

      <section aria-labelledby="friend-directory-heading">
        <h2 className="sr-only" id="friend-directory-heading">
          友情链接
        </h2>
        <FriendDirectory friends={friends} />
      </section>
    </div>
  );
}
