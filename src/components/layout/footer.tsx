import Link from "next/link";
import { Suspense } from "react";
import { blogName, icp } from "@/lib/site-info";

const CurrentYear = async () => {
  "use cache";
  return <>{new Date().getFullYear()}</>;
};

const linkClass = "underline decoration-separator-strong underline-offset-2";

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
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
      </div>
    </footer>
  );
};
