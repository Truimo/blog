"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

/**
 * 返回：有历史就回到来处，否则（直接打开分享链接）回首页。
 * 用 `next/link` 而不是裸 `<a>`，让静态壳内的跳转走客户端路由；
 * `href` 仍然是真实的 `/`，未水合时也做了正确的事。
 */
export function BackButton({
  href = "/" as Route,
  label,
  arrow = false,
}: {
  href?: Route;
  label: string;
  arrow?: boolean;
}) {
  const router = useRouter();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.history.length > 1) {
      event.preventDefault();
      router.back();
    }
  };

  return (
    <Link href={href} onClick={onClick} className="article-footer__button">
      {arrow && <span aria-hidden="true">←</span>}
      {label}
    </Link>
  );
}
