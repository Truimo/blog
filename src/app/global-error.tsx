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
    background-color: #f5f5f7;
    color: #1d1d1f;
  }
  .card {
    text-align: center;
    padding: 0 1rem;
    max-width: 28rem;
  }
  .code {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 700;
    color: #636366;
  }
  .title {
    margin: 0.5rem 0 0;
    font-size: 1.5rem;
    font-weight: 700;
    color: #1d1d1f;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #636366;
    word-break: break-word;
  }
  .actions { margin-top: 2rem; display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
  .button {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 1.25rem;
    font-size: 0.9375rem;
    font-family: inherit;
    color: #ffffff;
    background: #0066cc;
    border: 1px solid #0066cc;
    border-radius: 999px;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #004d99; border-color: #004d99; }
  .button.secondary {
    color: #1d1d1f;
    background: transparent;
    border-color: #d2d2d7;
  }
  .button.secondary:hover { border-color: #0369a1; color: #0369a1; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #0369a1;
    outline-offset: 3px;
  }
  /* 与 globals.css 的减动效策略一致：只停过渡，不动内容 */
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media (prefers-color-scheme: dark) {
    body { background-color: #0a0a0a; color: #f5f5f7; }
    .code { color: #a1a1a6; }
    .title { color: #f5f5f7; }
    .message { color: #a1a1a6; }
    .button {
      color: #0a0a0a;
      background: #2997ff;
      border-color: #2997ff;
    }
    .button:hover { background: #63a9ff; border-color: #63a9ff; }
    .button.secondary {
      color: #f5f5f7;
      background: transparent;
      border-color: #38383a;
    }
    .button.secondary:hover { border-color: #38bdf8; color: #38bdf8; }
    a:focus-visible, button:focus-visible { outline-color: #38bdf8; }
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
