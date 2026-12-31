"use client";

import type { Route } from "next";
import Link, { type LinkProps } from "next/link";
import { type ComponentPropsWithoutRef, useState } from "react";

type IntentPrefetchLinkProps<R extends string = string> = Omit<
  ComponentPropsWithoutRef<"a">,
  keyof LinkProps<R>
> &
  Omit<LinkProps<R>, "href" | "prefetch"> & {
    href: Route<R>;
    /** 首屏重点条目可直接预取完整静态载荷；其余先复用共享 App Shell，在悬停/聚焦时升级为逐链接预取 */
    eager?: boolean;
  };

export function IntentPrefetchLink<R extends string = string>({
  eager = false,
  onFocus,
  onPointerEnter,
  ...props
}: IntentPrefetchLinkProps<R>) {
  const [active, setActive] = useState(false);

  return (
    <Link
      {...props}
      prefetch={eager || active ? true : "auto"}
      onPointerEnter={(event) => {
        if (!active) setActive(true);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        if (!active) setActive(true);
        onFocus?.(event);
      }}
    />
  );
}
