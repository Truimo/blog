"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { aboutLink } from "@/lib/site-info";

const pageLinks = [
  { href: "/", label: "文章", title: "文章索引" },
  { href: "/friends", label: "友链", title: "友情链接" },
] as const;

const utilityLinks = [
  { href: "/feed", label: "RSS", title: "RSS 订阅", external: false },
  {
    href: aboutLink,
    label: "关于",
    title: "关于本站",
    external: true,
    optional: true,
  },
] as const;

function NavItems({ activeHref }: { activeHref?: string }) {
  return (
    <ul className="site-nav">
      {pageLinks.map((link) => {
        const active =
          activeHref !== undefined &&
          (link.href === "/"
            ? activeHref === "/"
            : activeHref.startsWith(link.href));
        return (
          <li key={link.href}>
            <Link
              className="site-nav__link"
              href={link.href}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
      {utilityLinks.map((link) =>
        link.external ? (
          <li
            className={
              "optional" in link && link.optional
                ? "site-nav__item--optional"
                : undefined
            }
            key={link.href}
          >
            <a
              className="site-nav__link"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              data-external="true"
            >
              {link.label}
              <span className="sr-only">（在新标签页打开）</span>
            </a>
          </li>
        ) : (
          <li key={link.href}>
            <a
              className="site-nav__link"
              href={link.href}
              type="application/rss+xml"
            >
              {link.label}
            </a>
          </li>
        ),
      )}
    </ul>
  );
}

/**
 * 不读取 pathname 的完整导航。
 * 静态壳在未知动态段下等待 pathname 时，用它保证品牌头与四个入口仍完整可见。
 */
export function StaticNavLinks() {
  return <NavItems />;
}

/**
 * 主导航：文章 / 友链 / RSS / 关于。
 * 仅因为需要 usePathname 标记 aria-current，才保留 Client Component；
 * 其余链接都是原生文档导航，不引入额外交互。
 */
export function NavLinks() {
  const pathname = usePathname();

  return <NavItems activeHref={pathname} />;
}
