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
    background-color: #fbfbfa;
    color: #181817;
  }
  .card {
    margin: 1.25rem;
    padding: 2rem;
    max-width: 28rem;
    border: 1px solid #e7e7e3;
    border-radius: 1.25rem;
    background: #ffffff;
    box-shadow: 0 1px 2px rgb(24 24 23 / 4%), 0 12px 40px rgb(24 24 23 / 5%);
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: #5b62e8;
  }
  .title {
    margin: 0.75rem 0 0;
    font-size: clamp(1.75rem, 1.3rem + 1.8vw, 2.5rem);
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 1.15;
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
    background: #5b62e8;
    border: 1px solid #5b62e8;
    border-radius: 0.5rem;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #4b52d8; border-color: #4b52d8; }
  .button.secondary {
    color: #181817;
    background: #ffffff;
    border-color: #d4d4cf;
  }
  .button.secondary:hover { border-color: #d4d4cf; color: #4b52d8; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #5b62e8;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #0f0f0e; color: #f4f4f1; }
    .card { background: #1c1c1a; border-color: #2a2a27; }
    .code { color: #8b91ff; }
    .title { color: #f4f4f1; }
    .message { color: #a6a6a0; }
    .button {
      color: #0f0f0e;
      background: #8b91ff;
      border-color: #8b91ff;
    }
    .button:hover { background: #aeb2ff; border-color: #aeb2ff; }
    .button.secondary {
      color: #f4f4f1;
      background: #171716;
      border-color: #41413c;
    }
    .button.secondary:hover { border-color: #41413c; color: #aeb2ff; }
    a:focus-visible, button:focus-visible { outline-color: #8b91ff; }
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
