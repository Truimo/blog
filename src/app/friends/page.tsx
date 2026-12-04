import type { Metadata } from "next";
import { FriendDirectory } from "@/components/friends/friend-directory";
import { aboutLink, blogLink, blogName, friends } from "@/lib/site-info";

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
          <p className="page-intro__description">
            一些持续写作、值得常去看看的站点。名单不长，都是会再点开的地址。
          </p>
        </div>
        <p className="page-intro__note">
          <a href={aboutLink} rel="noopener noreferrer" target="_blank">
            关于作者
            <span className="sr-only">（在新标签页打开）</span>
          </a>
        </p>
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
