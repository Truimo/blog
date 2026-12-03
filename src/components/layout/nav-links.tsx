"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [{ href: "/friends", label: "友链", title: "Friends" }] as const;

/**
 * 主导航链接。用 usePathname 标记当前页（aria-current），
 * 让键盘与读屏用户知道自己在哪里。
 */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex items-center gap-1 sm:gap-2">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <li key={link.href}>
            <Link
              className={
                active
                  ? "inline-flex min-h-11 items-center rounded-full px-3 text-link text-callout"
                  : "inline-flex min-h-11 items-center rounded-full px-3 text-callout text-ink-secondary transition-colors hover:text-link-hover"
              }
              href={link.href}
              title={link.title}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
      <li>
        <a
          className="inline-flex min-h-11 items-center rounded-full px-3 text-callout text-ink-secondary transition-colors hover:text-link-hover"
          href="https://www.truimo.com/about"
          title="About"
          target="_blank"
          rel="noopener noreferrer"
        >
          关于
        </a>
      </li>
    </ul>
  );
}
