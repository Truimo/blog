import { Suspense } from "react";
import { PostIndex, PostIndexSkeleton } from "@/components/home/post-index";
import { blogLink, blogName, blogTitle } from "@/lib/site-info";

export const metadata = {
  title: { absolute: blogTitle },
  alternates: { canonical: blogLink },
};

export default function HomePage(props: PageProps<"/">) {
  return (
    <div>
      <header className="border-b border-separator pb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h1 className="font-bold text-balance text-display text-ink">
            {blogName}
          </h1>
          <p className="text-caption text-ink-secondary">技术 · 阅读 · 生活</p>
        </div>
        <p className="mt-4 max-w-xl text-body text-ink-secondary leading-relaxed">
          记录技术、阅读与生活里值得留下的片段。
        </p>
        <p className="mt-4">
          <a
            className="group inline-flex min-h-11 items-center gap-2.5 text-caption font-medium text-ink-secondary transition-colors hover:text-link-hover"
            href="/feed"
          >
            <span className="flex size-7 items-center justify-center rounded-full border border-separator transition-colors group-hover:border-link">
              <RssIcon />
            </span>
            RSS 订阅
          </a>
        </p>
      </header>

      <section aria-labelledby="archive-heading" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3">
          <h2
            className="font-semibold text-ink text-title-3"
            id="archive-heading"
          >
            文章索引
          </h2>
          <p className="text-caption text-ink-secondary tabular-nums">
            按时间倒序
          </p>
        </div>
        <Suspense fallback={<PostIndexSkeleton />}>
          <PostIndex searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

function RssIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <circle cx="6.2" cy="17.8" r="2.2" />
      <path d="M4 10.4v3.2A6.4 6.4 0 0 1 10.4 20h3.2A9.6 9.6 0 0 0 4 10.4Z" />
      <path d="M4 4.6v3.2A12.2 12.2 0 0 1 16.2 20h3.2A15.4 15.4 0 0 0 4 4.6Z" />
    </svg>
  );
}
