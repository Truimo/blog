import Link from "next/link";
import { Suspense } from "react";
import { blogName, icp } from "@/lib/site-info";

const CurrentYear = async () => {
  "use cache";
  return <>{new Date().getFullYear()}</>;
};

/**
 * 页脚链接是句子内的行内链接，按 WCAG 2.2 的 2.5.8 属于"行内例外"，
 * 因此不强行撑到 44px（会把三行页脚拉成 130px 高），只加纵向内边距
 * 扩大实际命中区域。
 */
const linkClass = "inline-block py-1.5 transition-colors hover:text-link-hover";

export const Footer = () => {
  return (
    <footer className="border-separator border-t">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-7 text-center text-caption text-ink-secondary leading-loose">
        <p>
          Copyright&nbsp;&copy;&nbsp;2019&nbsp;-&nbsp;
          <Suspense fallback={null}>
            <CurrentYear />
          </Suspense>
          &nbsp;
          <Link className={linkClass} href="/">
            {blogName}
          </Link>
        </p>
        {icp && (
          <p>
            <a
              className={linkClass}
              href="https://beian.miit.gov.cn/"
              rel="nofollow noreferrer"
              target="_blank"
            >
              {icp}
            </a>
          </p>
        )}
        <p>
          Powered by{" "}
          <a
            className={linkClass}
            href="https://github.com/Truimo/blog"
            rel="noreferrer"
            target="_blank"
          >
            Truimo/blog
          </a>
        </p>
      </div>
    </footer>
  );
};
