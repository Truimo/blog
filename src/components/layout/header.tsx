import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, StaticNavLinks } from "@/components/layout/nav-links";
import { blogName, blogTagline } from "@/lib/site-info";

/**
 * 单层紧凑刊头：站名 + 固定副题 + 导航。
 * 不使用日期或运行期数据，保证 Cache Components 静态壳稳定。
 */
export const Header = () => {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand-row">
          <Link className="site-brand" href="/">
            <span className="site-brand__mark" aria-hidden="true">
              浅
            </span>
            <span className="site-brand__name">{blogName}</span>
            <span className="site-brand__meta" aria-hidden="true">
              {blogTagline}
            </span>
          </Link>
        </div>
        <nav aria-label="主导航">
          {/*
           * 静态路由（含 generateStaticParams 覆盖的文章页）在预渲染时就能解析 pathname。
           * 未知动态段会等待 pathname；fallback 必须是不读 hook 的完整导航，
           * 不能让静态壳出现「品牌在、导航消失」的半截页头。
           */}
          <Suspense fallback={<StaticNavLinks />}>
            <NavLinks />
          </Suspense>
        </nav>
      </div>
    </header>
  );
};
