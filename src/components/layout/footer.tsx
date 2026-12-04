import Link from "next/link";
import { Suspense } from "react";
import { blogName, icp } from "@/lib/site-info";

const CurrentYear = async () => {
  "use cache";
  return <>{new Date().getFullYear()}</>;
};

const linkClass = "site-footer__link";

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__legal">
            <Link className={linkClass} href="/">
              {blogName}
            </Link>
            <span aria-hidden="true">，</span>
            <span>2019 – </span>
            <Suspense fallback={null}>
              <CurrentYear />
            </Suspense>
          </p>
        </div>
        <nav aria-label="页脚导航" className="site-footer__nav">
          <Link className={linkClass} href="/friends">
            友链
          </Link>
          <a className={linkClass} href="/feed" rel="noreferrer">
            RSS
          </a>
          {icp && (
            <a
              className={linkClass}
              href="https://beian.miit.gov.cn/"
              rel="nofollow noopener noreferrer"
              target="_blank"
            >
              {icp}
            </a>
          )}
        </nav>
      </div>
    </footer>
  );
};
