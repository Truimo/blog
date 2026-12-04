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
    <div>
      <header className="border-separator border-b pb-7">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h1 className="font-bold text-ink text-title-2">朋友们</h1>
            <p className="mt-2 max-w-xl text-callout text-ink-secondary leading-relaxed">
              一些持续写作、值得常去看看的站点。
            </p>
          </div>
          <p className="text-caption text-ink-secondary tabular-nums">
            共 {friends.length} 个站点
          </p>
        </div>
      </header>

      <section aria-labelledby="friend-directory-heading" className="mt-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            className="font-medium text-caption text-ink-secondary tracking-[0.08em]"
            id="friend-directory-heading"
          >
            友链目录
          </h2>
          <p className="text-caption text-ink-secondary">
            外部链接将在新标签页打开
          </p>
        </div>
        <FriendDirectory friends={friends} />
      </section>
    </div>
  );
}
