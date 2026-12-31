"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { clsxm } from "@/lib/utils";

/**
 * Copies the post link to the clipboard. The visible label flips to "已复制"
 * for two seconds; the same message goes through a polite live region so
 * screen readers hear the result (a button's own label change is not
 * announced reliably, and aria-live on a button is not a valid target).
 */
export function CopyLinkButton({
  link,
  label = "复制链接",
}: {
  link: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useLayoutEffect(() => {
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
        setCopied(false);
        setMessage("");
      }
    };
  }, []);

  const onClick = async () => {
    try {
      await copyText(link);
      setCopied(true);
      setMessage("链接已复制到剪贴板");
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        setCopied(false);
        setMessage("");
      }, 2000);
    } catch {
      setCopied(false);
      setMessage("复制失败，请手动选择链接复制");
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-label={copied ? `${label}，已复制` : label}
        className={clsxm(
          "article-footer__button cursor-pointer select-none",
          copied && "text-accent",
        )}
      >
        {copied ? "已复制" : label}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </span>
  );
}
