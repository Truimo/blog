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
      <header className="friends-hero relative overflow-hidden rounded-[1.25rem] border border-separator bg-surface-raised p-6 shadow-[0_1px_2px_rgb(24_24_23_/_4%),_0_12px_40px_rgb(24_24_23_/_5%)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-16 size-64 rounded-full bg-accent/[0.08] blur-3xl"
        />
        <div className="relative max-w-[38rem]">
          <h1 className="font-bold text-[2rem] text-ink leading-[1.15] tracking-[-0.045em] sm:text-[2.25rem]">
            朋友们
          </h1>
          <p className="mt-2 max-w-[30rem] text-[0.9375rem] text-ink-secondary leading-[1.65]">
            一些持续写作、值得常去看看的站点。
          </p>
          <p className="mt-3 text-[0.75rem] text-ink-tertiary">
            共 {friends.length} 个站点，按推荐顺序排列
          </p>
        </div>
      </header>

      <section
        aria-labelledby="friend-directory-heading"
        className="mt-10 sm:mt-14"
      >
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            className="font-semibold text-[1.375rem] text-ink tracking-[-0.03em]"
            id="friend-directory-heading"
          >
            推荐阅读
          </h2>
          <p className="text-[0.75rem] text-ink-tertiary">
            外部链接将在新标签页打开
          </p>
        </div>
        <FriendDirectory friends={friends} />
      </section>
    </div>
  );
}
