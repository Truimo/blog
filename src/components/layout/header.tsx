import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, StaticNavLinks } from "@/components/layout/nav-links";
import { blogName } from "@/lib/site-info";

export const Header = () => {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-brand" href="/">
          <span className="site-brand__mark" aria-hidden="true">
            浅
          </span>
          <span className="site-brand__name">{blogName}</span>
        </Link>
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
