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
    background-color: #ffffff;
    color: #111111;
  }
  .card {
    padding: 0 1.25rem;
    max-width: 28rem;
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #737373;
  }
  .title {
    margin: 0.75rem 0 0;
    font-size: clamp(1.75rem, 1.3rem + 1.8vw, 2.5rem);
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.12;
    color: #111111;
    text-wrap: balance;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #565656;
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
    background: #111111;
    border: 1px solid #111111;
    border-radius: 2px;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #e8442e; border-color: #e8442e; }
  .button.secondary {
    color: #111111;
    background: transparent;
    border-color: #c9c9c4;
  }
  .button.secondary:hover { border-color: #111111; color: #111111; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #e8442e;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #0d0d0d; color: #f2f2f0; }
    .code { color: #8a8a87; }
    .title { color: #f2f2f0; }
    .message { color: #a3a3a0; }
    .button {
      color: #0d0d0d;
      background: #ff6b52;
      border-color: #ff6b52;
    }
    .button:hover { background: #ff8a74; border-color: #ff8a74; }
    .button.secondary {
      color: #f2f2f0;
      background: transparent;
      border-color: #454540;
    }
    .button.secondary:hover { border-color: #f2f2f0; color: #f2f2f0; }
    a:focus-visible, button:focus-visible { outline-color: #ff8a74; }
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
