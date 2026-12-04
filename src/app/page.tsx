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
      <header className="relative overflow-hidden rounded-[1.25rem] border border-separator bg-surface-raised p-6 shadow-[0_1px_2px_rgb(24_24_23_/_4%),_0_12px_40px_rgb(24_24_23_/_5%)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-16 size-64 rounded-full bg-accent/[0.08] blur-3xl"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[40rem]">
            <p className="font-mono text-[0.6875rem] font-medium text-accent uppercase tracking-[0.14em]">
              Written by Xiaomo
            </p>
            <h1 className="mt-3 text-balance font-bold text-[2.25rem] text-ink leading-[1.12] tracking-[-0.045em] sm:text-[2.75rem]">
              {blogName}
            </h1>
            <p className="mt-3 max-w-[32rem] text-pretty text-[0.9375rem] text-ink-secondary leading-[1.65]">
              {blogTagline}。记录技术、阅读与生活里值得留下的片段。
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <a
              className="inline-flex min-h-10 items-center rounded-[0.5rem] bg-accent px-4 text-caption font-medium text-button-fg shadow-[0_1px_2px_rgb(24_24_23_/_12%)] transition-colors hover:bg-accent-hover"
              href="/feed"
            >
              RSS 订阅
            </a>
            <a
              className="inline-flex min-h-10 items-center rounded-[0.5rem] px-4 text-caption font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
              href="https://www.truimo.com/about"
            >
              关于作者
            </a>
          </div>
        </div>
      </header>

      <section aria-labelledby="archive-heading" className="mt-10 sm:mt-14">
        <div className="flex items-baseline justify-between gap-6">
          <h2
            className="font-semibold text-[1.125rem] text-ink tracking-[-0.02em]"
            id="archive-heading"
          >
            最近文章
          </h2>
          <p className="font-mono text-[0.6875rem] text-ink-tertiary uppercase tracking-[0.1em]">
            Notes & essays
          </p>
        </div>
        <Suspense fallback={<PostIndexSkeleton />}>
          <PostIndex searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
