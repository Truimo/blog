"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatePage, stateButtonClass } from "@/components/layout/state-page";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatePage
      code="500"
      title="页面出错了"
      description="渲染这个页面时出了问题，再试一次通常就好了。"
    >
      <button
        type="button"
        onClick={retry}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-accent bg-accent px-5 text-callout text-white transition-colors hover:border-accent-hover hover:bg-accent-hover dark:text-canvas"
      >
        重试
      </button>
      <Link className={stateButtonClass} href="/">
        返回首页
      </Link>
      {error.digest && (
        <p className="mt-2 w-full font-mono text-caption text-ink-secondary">
          错误编号 {error.digest}
        </p>
      )}
    </StatePage>
  );
}
