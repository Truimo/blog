import { Suspense } from "react";
import { PostIndex, PostIndexSkeleton } from "@/components/home/post-index";
import { blogLink, blogName, blogTagline, blogTitle } from "@/lib/site-info";

export const metadata = {
  title: { absolute: blogTitle },
  alternates: { canonical: blogLink },
};

export default function HomePage(props: PageProps<"/">) {
  return (
    <div>
      <header className="grid gap-8 border-b border-separator pb-10 md:grid-cols-[minmax(0,1fr)_14rem] md:items-end md:gap-16">
        <div>
          <p className="font-mono text-label text-ink-tertiary uppercase">
            Personal archive / Since 2019
          </p>
          <h1 className="mt-3 text-balance font-bold text-display text-ink">
            {blogName}
          </h1>
          <p className="mt-3 max-w-[32rem] text-pretty text-callout text-ink-secondary leading-relaxed">
            {blogTagline}。记录技术、阅读与生活里值得留下的片段。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 md:justify-end">
          <a
            className="inline-flex min-h-11 items-center text-caption text-ink-secondary underline decoration-separator-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            href="/feed"
          >
            RSS 订阅
          </a>
          <span aria-hidden="true" className="text-separator-strong">
            /
          </span>
          <a
            className="inline-flex min-h-11 items-center text-caption text-ink-secondary underline decoration-separator-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            href="https://www.truimo.com/about"
          >
            关于作者
          </a>
        </div>
      </header>

      <section aria-labelledby="archive-heading" className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-separator pb-3">
          <h2
            className="font-sans font-semibold text-ink text-title-3"
            id="archive-heading"
          >
            文章
          </h2>
          <p className="font-mono text-caption text-ink-tertiary tabular-nums">
            Reverse chronological
          </p>
        </div>
        <Suspense fallback={<PostIndexSkeleton />}>
          <PostIndex searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
