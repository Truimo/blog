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
      className="embedded-link"
    >
      <div className="min-w-0">
        <p className="embedded-link__title">{title}</p>
        {description && (
          <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-ink-secondary leading-4">
            {description}
          </p>
        )}
        <p className="embedded-link__meta">{url}</p>
      </div>
      <span className="embedded-link__arrow" aria-hidden="true">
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
    width="14"
    height="14"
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
