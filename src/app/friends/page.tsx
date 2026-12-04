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
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-separator pb-8">
        <div>
          <p className="font-mono text-label text-ink-tertiary uppercase">
            Elsewhere
          </p>
          <h1 className="mt-3 font-bold text-ink text-[2rem] leading-tight tracking-[-0.03em]">
            朋友们
          </h1>
          <p className="mt-3 max-w-[32rem] text-callout text-ink-secondary leading-relaxed">
            一些持续写作、值得常去看看的站点。
          </p>
        </div>
        <p className="font-mono text-caption text-ink-tertiary tabular-nums">
          {friends.length} sites
        </p>
      </header>

      <section aria-labelledby="friend-directory-heading" className="mt-10">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2
            className="font-sans font-semibold text-ink text-title-3"
            id="friend-directory-heading"
          >
            目录
          </h2>
          <p className="text-caption text-ink-tertiary">
            外部链接将在新标签页打开
          </p>
        </div>
        <FriendDirectory friends={friends} />
      </section>
    </div>
  );
}
