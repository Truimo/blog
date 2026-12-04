import { icp } from "@/lib/site-info";

const linkClass = "site-footer__link";

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__legal">
            Copyright © 2019 - 2026 浅小沫的博客
          </p>
        </div>
        <nav aria-label="页脚导航" className="site-footer__nav">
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
