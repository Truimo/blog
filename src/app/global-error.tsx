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
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI",
      "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC",
      sans-serif;
    background-color: #f3f0e7;
    color: #1e1d19;
  }
  .card {
    margin: 1.25rem;
    padding: 2rem 0;
    max-width: 28rem;
    border-top: 2px solid #1e1d19;
    border-bottom: 1px solid #d6d1c4;
  }
  .code {
    margin: 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    letter-spacing: 0;
    color: #1f5c64;
  }
  .title {
    margin: 0.6rem 0 0;
    font-size: 2rem;
    font-family: "Songti SC", "STSong", "SimSun", "Noto Serif SC",
      "Source Han Serif SC", Georgia, serif;
    font-weight: 600;
    letter-spacing: 0;
    line-height: 1.2;
    color: #1e1d19;
    text-wrap: balance;
  }
  .message {
    margin: 0.75rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #57544a;
    word-break: break-word;
    text-wrap: pretty;
  }
  .digest {
    margin: 0.75rem 0 0;
    font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
    font-size: 0.75rem;
    line-height: 1.5;
    color: #6b675c;
  }
  .actions { margin-top: 1.75rem; display: flex; gap: 0.75rem; flex-wrap: wrap; }
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding: 0 1rem;
    font-size: 0.9375rem;
    font-weight: 600;
    font-family: inherit;
    color: #fbf9f3;
    background: #9c3f2e;
    border: 1px solid #9c3f2e;
    border-radius: 0.1875rem;
    cursor: pointer;
    text-decoration: none;
  }
  .button:hover { background: #7f3022; border-color: #7f3022; }
  .button.secondary {
    color: #1e1d19;
    background: transparent;
    border-color: #b3ac9e;
  }
  .button.secondary:hover { border-color: #1e1d19; background: #e9e5da; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid #9c3f2e;
    outline-offset: 3px;
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition-duration: 0.01ms !important; }
    html { scroll-behavior: auto !important; }
  }
  @media screen and (prefers-color-scheme: dark) {
    body { background-color: #141412; color: #efebe2; }
    .card { border-top-color: #efebe2; border-bottom-color: #34332d; }
    .code { color: #8ec8ce; }
    .title { color: #efebe2; }
    .message { color: #b2aea2; }
    .digest { color: #9a968a; }
    .button {
      color: #141412;
      background: #e2937f;
      border-color: #e2937f;
    }
    .button:hover { background: #f0b7a8; border-color: #f0b7a8; }
    .button.secondary {
      color: #efebe2;
      background: transparent;
      border-color: #535048;
    }
    .button.secondary:hover { border-color: #efebe2; background: #252520; }
    a:focus-visible, button:focus-visible { outline-color: #e2937f; }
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
          {error.digest && <p className="digest">错误编号 {error.digest}</p>}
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
