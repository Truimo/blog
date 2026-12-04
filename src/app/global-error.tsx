"use client";

import { useEffect } from "react";
import { blogName } from "@/lib/site-info";

// global-error 会替换根布局，因此全站 CSS 不可用。这里的值必须与
// globals.css 里的令牌手工保持一致（深色模式同样如此）。
const styles = `
  :root { color-scheme: light dark; }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text",
      "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
      "Noto Sans SC", "Helvetica Neue", Arial, sans-serif;
    background-color: #f6f3ed;
    color: #1a1917;
  }
  .card {
    text-align: center;
    padding: 0 1rem;
    max-width: 28rem;
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #746e63;
  }
  .title {
    margin: 0.75rem 0 0;
    font-family: "Iowan Old Style", "Palatino Linotype", "Songti SC",
      "Noto Serif CJK SC", Georgia, serif;
    font-size: clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem);
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.16;
    color: #1a1917;
    text-wrap: balance;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #5d584f;
    word-break: break-word;
    text-wrap: pretty;
  }
  .actions { margin-top: 2rem; display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: 0 1.25rem;
    font-size: 0.9375rem;
    font-family: inherit;
    color: #ffffff;
    background: #9b3d2e;
    border: 1px solid #9b3d2e;
    border-radius: 999px;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #7d3025; border-color: #7d3025; }
  .button.secondary {
    color: #1a1917;
    background: transparent;
    border-color: #c7beb0;
  }
  .button.secondary:hover { border-color: #1e5f74; color: #174c5d; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #1e5f74;
    outline-offset: 3px;
  }
  /* 与 globals.css 的减动效策略一致：只停过渡，不动内容 */
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #131211; color: #f2ede4; }
    .code { color: #a9a196; }
    .title { color: #f2ede4; }
    .message { color: #bcb4a8; }
    .button {
      color: #131211;
      background: #e6a490;
      border-color: #e6a490;
    }
    .button:hover { background: #f0b9a8; border-color: #f0b9a8; }
    .button.secondary {
      color: #f2ede4;
      background: transparent;
      border-color: #514a42;
    }
    .button.secondary:hover { border-color: #7fc8d8; color: #a9e0eb; }
    a:focus-visible, button:focus-visible { outline-color: #7fc8d8; }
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
