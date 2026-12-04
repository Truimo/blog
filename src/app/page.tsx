import Link from "next/link";
import { Suspense } from "react";
import { PostIndex, PostIndexSkeleton } from "@/components/home/post-index";
import { aboutLink, blogLink, blogName, blogTitle } from "@/lib/site-info";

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
        <p className="home-intro__description">
          技术、阅读与生活。把想清楚的事情写下来，也把还没想清楚的留在路上。
        </p>
        <p className="home-intro__note">持续写作，偶尔整理。</p>
        <nav aria-label="站点链接" className="home-intro__links">
          <a href="/feed">RSS 订阅</a>
          <a href={aboutLink} rel="noopener noreferrer" target="_blank">
            关于作者
            <span className="sr-only">（在新标签页打开）</span>
          </a>
        </nav>
      </header>

      <div className="home-main">
        <div className="home-main__heading">
          <h2 className="home-main__title" id="archive-heading">
            文章
          </h2>
          <Link className="home-main__all" href="/feed">
            RSS
          </Link>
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
