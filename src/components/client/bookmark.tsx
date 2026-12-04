"use client";

import { useEffect, useState } from "react";
import { safeHref } from "@/lib/url";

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
  const href = safeHref(url);
  const title = meta?.title ?? host;
  const description = meta?.description ?? meta?.open_graph?.description;
  const content = (
    <div className="min-w-0">
      <p className="embedded-link__title">{title}</p>
      {description && (
        <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-ink-secondary leading-4">
          {description}
        </p>
      )}
      <p className="embedded-link__meta">{url}</p>
    </div>
  );

  if (!href) {
    return <div className="embedded-link">{content}</div>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="embedded-link"
    >
      {content}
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
