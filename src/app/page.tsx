import { Suspense } from "react";
import { PostIndex, PostIndexSkeleton } from "@/components/home/post-index";
import { blogLink, blogName, blogTagline, blogTitle } from "@/lib/site-info";

export const ensureStatic = "shell";

export const metadata = {
  title: { absolute: blogTitle },
  alternates: { canonical: blogLink },
};

export default function HomePage(props: PageProps<"/">) {
  return (
    <div className="home-shell">
      <header className="home-intro">
        <div className="home-intro__masthead">
          <p className="home-intro__seal" aria-hidden="true">
            沫
          </p>
          <h1 className="home-intro__title">{blogName}</h1>
        </div>
        <p className="home-intro__description">{blogTagline}。</p>
      </header>

      <div className="home-main">
        <div className="home-main__heading">
          <h2 className="home-main__title" id="archive-heading">
            文章
          </h2>
          <a className="home-main__all" href="/feed" type="application/rss+xml">
            RSS
          </a>
        </div>
        <section aria-labelledby="archive-heading" className="archive">
          <Suspense fallback={<PostIndexSkeleton />}>
            <PostIndex searchParams={props.searchParams} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
