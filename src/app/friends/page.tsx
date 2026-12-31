import type { Metadata } from "next";
import { FriendDirectory } from "@/components/friends/friend-directory";
import { blogLink, blogName, friends } from "@/lib/site-info";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "友链",
  description: `${blogName} 的友情链接`,
  alternates: { canonical: `${blogLink}/friends` },
};

export default function FriendsPage() {
  return (
    <>
      <header className="page-intro">
        <div className="page-intro__lead">
          <h1 className="page-intro__title">朋友们</h1>
          <p className="page-intro__description">海内存知己，天涯若比邻。</p>
        </div>
      </header>

      <section aria-labelledby="friend-directory-heading">
        <h2 className="sr-only" id="friend-directory-heading">
          友情链接
        </h2>
        <FriendDirectory friends={friends} />
      </section>
    </>
  );
}
