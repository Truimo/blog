import type { PageIconResponse } from "@notionhq/client/build/src/api-endpoints.js";
import { safeHref } from "@/lib/url";

const NOTION_ICONS_PREFIX = "https://www.notion.so/icons/";
const ICON_STYLE = { width: "1em", height: "1em" } as const;

function imgNode(rawSrc: string, rawSrcSetDark?: string) {
  const src = safeHref(rawSrc);
  if (!src) return null;
  const srcSetDark = rawSrcSetDark ? safeHref(rawSrcSetDark) : undefined;

  if (srcSetDark) {
    return (
      <picture>
        <source
          media="(prefers-color-scheme: dark)"
          srcSet={srcSetDark}
          type="image/svg+xml"
        />
        <img
          className="notion-inline-icon inline-block object-contain"
          style={ICON_STYLE}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      </picture>
    );
  }
  return (
    // biome-ignore lint/performance/noImgElement: tiny notion icon without dimensions
    <img
      className="notion-inline-icon inline-block object-contain"
      style={ICON_STYLE}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}

/**
 * Renders any Notion page icon (emoji, file, external URL, custom emoji or
 * built-in "noticon"). Noticons switch fill colors via ?mode=light/dark,
 * so they get a <picture> with a dark-scheme source to stay readable in
 * the site's prefers-color-scheme dark mode.
 */
export function Icon({ icon }: { icon: PageIconResponse }) {
  switch (icon.type) {
    case "emoji":
      return <span>{icon.emoji}</span>;
    case "icon": {
      const file = `${icon.icon.name}_${icon.icon.color}.svg`;
      return imgNode(
        `/api/notion/icons/${file}?mode=light`,
        `/api/notion/icons/${file}?mode=dark`,
      );
    }
    case "external": {
      const url = icon.external.url;
      if (url.startsWith(NOTION_ICONS_PREFIX)) {
        const rest = url.slice(NOTION_ICONS_PREFIX.length);
        if (!rest.includes("?") && rest.endsWith(".svg")) {
          return imgNode(
            `/api/notion/icons/${rest}?mode=light`,
            `/api/notion/icons/${rest}?mode=dark`,
          );
        }
        return imgNode(`/api/notion/icons/${rest}`);
      }
      return imgNode(url);
    }
    case "file":
      return imgNode(icon.file.url);
    case "custom_emoji":
      return imgNode(icon.custom_emoji.url);
    default:
      return null;
  }
}
