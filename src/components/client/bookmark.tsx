"use client";

import { useEffect, useState } from "react";

interface BookmarkMeta {
  title?: string;
  description?: string;
  open_graph?: { description?: string };
}

/**
 * Fetches bookmark metadata (title/description) from the server endpoint on
 * the client and renders a restrained link row. Falls back to the raw URL
 * host while loading or when the request fails.
 */
export function BookmarkCard({
  url,
  endpoint,
}: {
  url: string;
  endpoint: string;
}) {
  const [meta, setMeta] = useState<BookmarkMeta | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
          signal: AbortSignal.timeout(3000),
        });
        if (!response.ok) return;
        if (cancelled) return;
        setMeta((await response.json()) as BookmarkMeta);
      } catch {
        // Keep the host fallback.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url, endpoint]);

  const host = getHost(url);
  const title = meta?.title ?? host;
  const description = meta?.description ?? meta?.open_graph?.description;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="grid min-h-14 grid-cols-[minmax(0,1fr)_3rem] overflow-hidden rounded-[0.75rem] border border-separator bg-surface-raised no-underline transition-colors hover:border-separator-strong"
    >
      <div className="min-w-0 px-4 py-3.5 text-left">
        <p className="overflow-hidden text-ellipsis whitespace-nowrap font-medium text-[0.875rem] text-ink leading-5">
          {title}
        </p>
        {description && (
          <p className="mt-0.5 line-clamp-2 text-[0.75rem] text-ink-secondary leading-4">
            {description}
          </p>
        )}
        <p className="mt-1.5 flex items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[0.6875rem] text-ink-tertiary leading-4">
          <span>{url}</span>
          <ExternalLinkIcon />
        </p>
      </div>
      <span
        aria-hidden="true"
        className="grid place-items-center border-l border-separator text-ink-tertiary"
      >
        <ExternalLinkIcon />
      </span>
      <span className="sr-only">（在新标签页打开）</span>
    </a>
  );
}

function getHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

const ExternalLinkIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);
