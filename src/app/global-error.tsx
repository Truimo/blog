"use client";

import { useEffect } from "react";
import { blogName } from "@/lib/site-info";

const styles = `
  :root { color-scheme: light dark; }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
      "Noto Sans SC", "Segoe UI", sans-serif;
    background-color: #fcfcfb;
    color: #181817;
  }
  .card {
    margin: 1.25rem;
    padding: 2rem;
    max-width: 28rem;
    border-top: 1px solid #181817;
    border-bottom: 1px solid #e6e6e1;
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    letter-spacing: 0.04em;
    color: #1f5fd1;
  }
  .title {
    margin: 0.75rem 0 0;
    font-size: 2rem;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
      "Noto Sans SC", "Segoe UI", sans-serif;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.2;
    color: #181817;
    text-wrap: balance;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #5f5f5b;
    word-break: break-word;
    text-wrap: pretty;
  }
  .actions { margin-top: 2rem; display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: 0 1rem;
    font-size: 0.9375rem;
    font-family: inherit;
    color: #ffffff;
    background: #181817;
    border: 1px solid #181817;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #1f5fd1; border-color: #1f5fd1; }
  .button.secondary {
    color: #181817;
    background: transparent;
    border-color: #cfcfc8;
  }
  .button.secondary:hover { border-color: #181817; color: #1f5fd1; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #1f5fd1;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #111110; color: #f2f2ee; }
    .card { border-color: #f2f2ee; }
    .code { color: #8fb3ff; }
    .title { color: #f2f2ee; }
    .message { color: #aaa9a1; }
    .button {
      color: #111110;
      background: #f2f2ee;
      border-color: #f2f2ee;
    }
    .button:hover { background: #8fb3ff; border-color: #8fb3ff; }
    .button.secondary {
      color: #f2f2ee;
      background: transparent;
      border-color: #454540;
    }
    .button.secondary:hover { border-color: #f2f2ee; color: #8fb3ff; }
    a:focus-visible, button:focus-visible { outline-color: #8fb3ff; }
  }
`;

export default function GlobalError({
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
    // global-error must include html and body tags
    <html lang="zh-CN">
      <body>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: scoped static styles for the fallback document */}
        <style dangerouslySetInnerHTML={{ __html: styles }} />
        <div className="card">
          {/* 编号只是标记，与 not-found / error 的 StatePage 一致：不进读屏顺序 */}
          <p className="code" aria-hidden="true">
            500
          </p>
          <h1 className="title">页面出错了</h1>
          <p className="message">
            渲染这个页面时出了问题，再试一次通常就好了。
          </p>
          <div className="actions">
            <button type="button" className="button" onClick={retry}>
              重试
            </button>
            <a className="button secondary" href="/">
              返回首页 - {blogName}
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
