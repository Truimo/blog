import { Suspense } from "react";
import {
  LeadPost,
  LeadPostSkeleton,
  PostIndex,
  PostIndexSkeleton,
} from "@/components/home/post-index";
import {
  aboutLink,
  blogLink,
  blogName,
  blogTagline,
  blogTitle,
} from "@/lib/site-info";

export const metadata = {
  title: { absolute: blogTitle },
  alternates: { canonical: blogLink },
};

export default function HomePage(props: PageProps<"/">) {
  return (
    <div className="home">
      <header className="home-intro">
        <h1 className="home-intro__title">{blogName}</h1>
        <p className="home-intro__description">
          {blogTagline}。把值得再读一遍的想法，慢慢写在这里。
        </p>
        <div className="home-intro__meta">
          <a
            className="home-intro__link home-intro__link--primary"
            href="/feed"
          >
            RSS 订阅
          </a>
          <a
            className="home-intro__link home-intro__link--quiet"
            href={aboutLink}
            rel="noopener noreferrer"
            target="_blank"
          >
            关于作者
            <span className="sr-only">（在新标签页打开）</span>
          </a>
        </div>
      </header>

      <Suspense fallback={<LeadPostSkeleton />}>
        <LeadPost searchParams={props.searchParams} />
      </Suspense>

      <section
        aria-labelledby="archive-heading"
        className="archive"
        id="archive"
      >
        <div className="archive__heading">
          <h2 className="archive__title" id="archive-heading">
            更早的文章
          </h2>
        </div>
        <Suspense fallback={<PostIndexSkeleton />}>
          <PostIndex searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
