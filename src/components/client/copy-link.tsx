"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Copies the post link to the clipboard. The visible label flips to "已复制"
 * for two seconds; the same message goes through a polite live region so
 * screen readers hear the result (a button's own label change is not
 * announced reliably, and aria-live on a button is not a valid target).
 */
export function CopyLinkButton({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setMessage("链接已复制到剪贴板");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setCopied(false);
        setMessage("");
      }, 2000);
    } catch {
      setMessage("复制失败，请手动选择链接复制");
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex min-h-11 min-w-11 cursor-pointer select-none items-center justify-center rounded-full border border-separator px-3.5 text-caption text-ink transition-colors hover:border-link hover:text-link-hover print:hidden md:min-h-11"
      >
        {copied ? "已复制" : "复制链接"}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </span>
  );
}
