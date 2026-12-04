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
    background-color: #f2efe7;
    color: #1f1e1a;
  }
  .card {
    margin: 1.25rem;
    padding: 2rem;
    max-width: 28rem;
    border-top: 1px solid #1f1e1a;
    border-bottom: 1px solid #d7d2c5;
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    letter-spacing: 0;
    color: #235c64;
  }
  .title {
    margin: 0.75rem 0 0;
    font-size: 2rem;
    font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
      "Noto Sans SC", "Segoe UI", sans-serif;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.2;
    color: #1f1e1a;
    text-wrap: balance;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #5c594f;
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
    color: #fbf9f3;
    background: #235c64;
    border: 1px solid #235c64;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #16434a; border-color: #16434a; }
  .button.secondary {
    color: #1f1e1a;
    background: transparent;
    border-color: #b7b0a1;
  }
  .button.secondary:hover { border-color: #235c64; color: #235c64; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #235c64;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #141412; color: #efebe2; }
    .card { border-color: #efebe2; border-bottom-color: #34332d; }
    .code { color: #8ec8ce; }
    .title { color: #efebe2; }
    .message { color: #b2aea2; }
    .button {
      color: #141412;
      background: #8ec8ce;
      border-color: #8ec8ce;
    }
    .button:hover { background: #b3dde1; border-color: #b3dde1; }
    .button.secondary {
      color: #efebe2;
      background: transparent;
      border-color: #535048;
    }
    .button.secondary:hover { border-color: #8ec8ce; color: #8ec8ce; }
    a:focus-visible, button:focus-visible { outline-color: #8ec8ce; }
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
