"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

/**
 * 返回：有历史就回到来处，否则（直接打开分享链接）回首页。
 * 用 `next/link` 而不是裸 `<a>`，让静态壳内的跳转走客户端路由；
 * `href` 仍然是真实的 `/`，未水合时也做了正确的事。
 */
export function BackButton({ label }: { label: string }) {
  const router = useRouter();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.history.length > 1) {
      event.preventDefault();
      router.back();
    }
  };

  return (
    <Link
      href="/"
      onClick={onClick}
      className="inline-flex min-h-11 items-center text-caption text-ink-secondary underline decoration-separator-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
    >
      {label}
    </Link>
  );
}
