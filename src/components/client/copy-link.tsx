"use client";

import { useEffect, useRef, useState } from "react";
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

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onClick = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        fallbackCopy(link);
      }
      setCopied(true);
      setMessage("链接已复制到剪贴板");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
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
          "inline-flex cursor-pointer select-none items-center justify-center border-separator text-ink transition-colors",
          "hover:border-link hover:text-link-hover",
          "print:hidden",
          "min-h-11 min-w-11 rounded-full border px-4 text-caption",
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

/** 非安全上下文（如局域网预览）没有 Clipboard API 时的退路。 */
function fallbackCopy(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  textarea.remove();
  if (!ok) throw new Error("copy failed");
}
