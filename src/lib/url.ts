/**
 * Validates href values from external/CMS sources. Allows relative URLs
 * (`/`, `#`, `?`) and `http:`, `https:`, `mailto:` protocols; rejects
 * `javascript:`, `data:`, `vbscript:`, etc.
 */
export function safeHref(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("?")
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}
