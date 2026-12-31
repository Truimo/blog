"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { clsxm } from "@/lib/utils";

/**
 * 代码卡片复制按钮：仅保留最小交互岛，语法高亮已在服务端完成。
 * Activity 隐藏路由时清理未到期的「已复制」状态，避免返回页面时残留旧提示。
 */
export function CodeCopyButton({ text }: { text: string }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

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

  const copy = async () => {
    try {
      await copyText(text);
      setCopied(true);
      setMessage("代码已复制到剪贴板");
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        setCopied(false);
        setMessage("");
      }, 2000);
    } catch {
      setCopied(false);
      setMessage("复制失败，请手动选择代码复制");
    }
  };

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={copy}
        className={clsxm(
          "inline-flex min-h-8 items-center px-1 text-[0.6875rem] transition-colors",
          copied ? "text-accent" : "text-code-label hover:text-code-ink",
        )}
        aria-label={copied ? "代码已复制，再次复制" : "复制代码"}
      >
        {copied ? "已复制" : "复制"}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </span>
  );
}
