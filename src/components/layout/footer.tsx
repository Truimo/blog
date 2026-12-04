import Link from "next/link";
import { Suspense } from "react";
import { aboutLink, blogName, blogTagline, icp } from "@/lib/site-info";

const CurrentYear = async () => {
  "use cache";
  return <>{new Date().getFullYear()}</>;
};

/**
 * 页脚链接是句子内的行内链接，按 WCAG 2.2 的 2.5.8 属于"行内例外"，
 * 因此不强行撑到 44px（会把页脚拉得过高），只加纵向内边距扩大命中区域。
 */
const linkClass = "inline-block py-1.5 transition-colors hover:text-link-hover";

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link className="site-footer__name" href="/">
            {blogName}
          </Link>
          <p className="site-footer__tagline">
            {blogTagline}。以文字留存值得回看的部分。
          </p>
          <p className="site-footer__legal">
            Copyright&nbsp;&copy;&nbsp;2019&nbsp;-&nbsp;
            <Suspense fallback={null}>
              <CurrentYear />
            </Suspense>
            &nbsp;
            <Link className={linkClass} href="/">
              {blogName}
            </Link>
            {icp && (
              <>
                <span aria-hidden="true"> · </span>
                <a
                  className={linkClass}
                  href="https://beian.miit.gov.cn/"
                  rel="nofollow noopener noreferrer"
                  target="_blank"
                >
                  {icp}
                </a>
              </>
            )}
          </p>
        </div>

        <div className="sm:text-right">
          <nav aria-label="页脚导航">
            <ul className="site-footer__nav">
              <li>
                <Link className="site-footer__link" href="/">
                  文章
                </Link>
              </li>
              <li>
                <Link className="site-footer__link" href="/friends">
                  友链
                </Link>
              </li>
              <li>
                <a className="site-footer__link" href="/feed">
                  RSS
                </a>
              </li>
              <li>
                <a
                  className="site-footer__link"
                  href={aboutLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  关于
                  <span className="sr-only">（在新标签页打开）</span>
                </a>
              </li>
            </ul>
          </nav>
          <p className="site-footer__tech mt-3">
            由 Next.js、Notion 与 Tailwind CSS 驱动 ·{" "}
            <a
              className={linkClass}
              href="https://github.com/Truimo/blog"
              rel="noreferrer"
              target="_blank"
            >
              查看源码
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
