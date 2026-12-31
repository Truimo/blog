import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { cacheLife, cacheTag } from "next/cache";

export interface BookmarkMeta {
  title?: string;
  description?: string;
  open_graph?: { description?: string };
}

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAX_REDIRECTS = 3;
const MAX_HEAD_BYTES = 64 * 1024;
const FETCH_TIMEOUT_MS = 3000;
const ALLOW_LOCAL_FAKE_IP_DNS = !process.env.VERCEL;

function isPublicIPv4(ip: string, allowBenchmarkFakeIp = false): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return false;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    if (String(n) !== part || n < 0 || n > 255) return false;
    nums.push(n);
  }
  const [a, b, c] = nums;
  if (a === 0 || a === 10 || a === 127) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;
  if (a === 192 && b === 168) return false;
  if (!allowBenchmarkFakeIp && a === 198 && (b === 18 || b === 19)) {
    return false;
  }
  if (a === 198 && b === 51 && c === 100) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  if (a >= 224) return false;
  return true;
}

function parseIPv6Groups(raw: string): Uint16Array | null {
  if (raw.includes("%")) return null;
  let addr = raw.toLowerCase();

  // 处理末尾内嵌的 IPv4（如 ::ffff:127.0.0.1）
  const lastColon = addr.lastIndexOf(":");
  if (lastColon !== -1 && addr.includes(".", lastColon)) {
    const ipv4Part = addr.slice(lastColon + 1);
    const octets = ipv4Part.split(".").map(Number);
    if (
      octets.length !== 4 ||
      octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
    ) {
      return null;
    }
    const hi = ((octets[0] << 8) | octets[1]).toString(16);
    const lo = ((octets[2] << 8) | octets[3]).toString(16);
    addr = `${addr.slice(0, lastColon)}:${hi}:${lo}`;
  }

  const halves = addr.split("::");
  if (halves.length > 2) return null;

  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  if (
    (halves.length === 1 && left.length !== 8) ||
    (halves.length === 2 && missing < 1)
  ) {
    return null;
  }

  const full = [...left, ...Array<string>(missing).fill("0"), ...right];
  if (full.length !== 8) return null;

  const groups = new Uint16Array(8);
  for (let i = 0; i < 8; i++) {
    const seg = full[i];
    if (!/^[0-9a-f]{1,4}$/.test(seg)) return null;
    groups[i] = Number.parseInt(seg, 16);
  }
  return groups;
}

function embeddedIPv4(hi: number, lo: number): string {
  return `${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`;
}

function isPublicIPv6(ip: string): boolean {
  const g = parseIPv6Groups(ip);
  if (!g) return false;

  const allZeroPrefix6 =
    g[0] === 0 &&
    g[1] === 0 &&
    g[2] === 0 &&
    g[3] === 0 &&
    g[4] === 0 &&
    g[5] === 0;
  // :: (未指定) 与 ::1 (环回) 与 IPv4 兼容前缀
  if (allZeroPrefix6) {
    if (g[6] === 0 && (g[7] === 0 || g[7] === 1)) return false;
    return isPublicIPv4(embeddedIPv4(g[6], g[7]));
  }
  // ::ffff:0:0/96 (IPv4-mapped)
  if (
    g[0] === 0 &&
    g[1] === 0 &&
    g[2] === 0 &&
    g[3] === 0 &&
    g[4] === 0 &&
    g[5] === 0xffff
  ) {
    return isPublicIPv4(embeddedIPv4(g[6], g[7]));
  }
  // ::ffff:0:0:0/96 (IPv4-translated)
  if (
    g[0] === 0 &&
    g[1] === 0 &&
    g[2] === 0 &&
    g[3] === 0 &&
    g[4] === 0xffff &&
    g[5] === 0
  ) {
    return isPublicIPv4(embeddedIPv4(g[6], g[7]));
  }
  // 64:ff9b::/96 & 64:ff9b:1::/48 (NAT64)
  if (g[0] === 0x0064 && g[1] === 0xff9b) {
    return isPublicIPv4(embeddedIPv4(g[6], g[7]));
  }
  // 100::/64 (Discard)
  if (g[0] === 0x0100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return false;
  // 2001:0000::/32 (Teredo) & 2001:db8::/32 (文档示例)
  if (g[0] === 0x2001 && (g[1] === 0x0000 || g[1] === 0x0db8)) return false;
  // 2002::/16 (6to4)
  if (g[0] === 0x2002) return isPublicIPv4(embeddedIPv4(g[1], g[2]));
  // fc00::/7 (Unique Local)
  if ((g[0] & 0xfe00) === 0xfc00) return false;
  // fe80::/10 (Link-Local)
  if ((g[0] & 0xffc0) === 0xfe80) return false;
  // ff00::/8 (Multicast)
  if ((g[0] & 0xff00) === 0xff00) return false;

  return true;
}

function isPublicIp(ip: string, allowBenchmarkFakeIp = false): boolean {
  const family = isIP(ip);
  if (family === 4) return isPublicIPv4(ip, allowBenchmarkFakeIp);
  if (family === 6) return isPublicIPv6(ip);
  return false;
}

export function isSafeUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;

  const rawHost = url.hostname.toLowerCase();
  const host =
    rawHost.startsWith("[") && rawHost.endsWith("]")
      ? rawHost.slice(1, -1)
      : rawHost.replace(/\.$/, "");

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa")
  ) {
    return false;
  }

  const family = isIP(host);
  if (family === 4) return isPublicIPv4(host);
  if (family === 6) return isPublicIPv6(host);

  return host.includes(".");
}

async function assertSafeTarget(urlStr: string): Promise<URL | null> {
  if (!isSafeUrl(urlStr)) return null;
  const parsed = new URL(urlStr);
  const rawHost = parsed.hostname.toLowerCase();
  const host =
    rawHost.startsWith("[") && rawHost.endsWith("]")
      ? rawHost.slice(1, -1)
      : rawHost.replace(/\.$/, "");

  if (isIP(host) !== 0) {
    return isPublicIp(host) ? parsed : null;
  }

  try {
    const records = await lookup(host, { all: true, verbatim: true });
    if (records.length === 0) return null;
    for (const record of records) {
      if (!isPublicIp(record.address, ALLOW_LOCAL_FAKE_IP_DNS)) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  copy: "©",
  reg: "®",
  middot: "·",
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);/gi, (full, hex: string) => {
      const cp = Number.parseInt(hex, 16);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    })
    .replace(/&#(\d+);/g, (full, dec: string) => {
      const cp = Number.parseInt(dec, 10);
      return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    })
    .replace(/&([a-z]+);/gi, (full, name: string) => {
      return NAMED_ENTITIES[name.toLowerCase()] ?? full;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function detectCharset(
  contentType: string | null,
  asciiSample: string,
): string {
  const headerMatch = /charset\s*=\s*["']?([a-z0-9._-]+)["']?/i.exec(
    contentType ?? "",
  );
  if (headerMatch?.[1]) return headerMatch[1].toLowerCase();

  const metaMatch = /<meta\b[^>]*?charset\s*=\s*["']?\s*([a-z0-9._-]+)/i.exec(
    asciiSample,
  );
  return metaMatch?.[1]?.toLowerCase() ?? "utf-8";
}

function decodeHtmlBuffer(
  bytes: Uint8Array,
  contentType: string | null,
): string {
  const asciiSample = new TextDecoder("latin1").decode(bytes.subarray(0, 4096));
  const charset = detectCharset(contentType, asciiSample);
  try {
    return new TextDecoder(charset).decode(bytes);
  } catch {
    return new TextDecoder("utf-8").decode(bytes);
  }
}

function parseAttributes(tagBody: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const re =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  for (const match of tagBody.matchAll(re)) {
    const key = match[1]?.toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    if (key) attrs.set(key, val);
  }
  return attrs;
}

function parseHeadMeta(html: string): BookmarkMeta {
  const headEnd = html.search(/<\/head\s*>/i);
  const head = headEnd === -1 ? html : html.slice(0, headEnd);

  let htmlTitle: string | undefined;
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(head);
  if (titleMatch?.[1]) {
    const decoded = decodeHtmlEntities(titleMatch[1]);
    if (decoded) htmlTitle = decoded;
  }

  let metaDesc: string | undefined;
  let ogTitle: string | undefined;
  let ogDesc: string | undefined;
  let twitterTitle: string | undefined;
  let twitterDesc: string | undefined;

  for (const match of head.matchAll(/<meta\b([^>]*?)>/gi)) {
    const attrs = parseAttributes(match[1] ?? "");
    const rawContent = attrs.get("content");
    if (!rawContent) continue;
    const content = decodeHtmlEntities(rawContent);
    if (!content) continue;

    const name = (attrs.get("name") ?? "").toLowerCase();
    const prop = (attrs.get("property") ?? "").toLowerCase();

    if (!metaDesc && name === "description") metaDesc = content;
    if (!ogTitle && (prop === "og:title" || name === "og:title")) {
      ogTitle = content;
    }
    if (!ogDesc && (prop === "og:description" || name === "og:description")) {
      ogDesc = content;
    }
    if (
      !twitterTitle &&
      (name === "twitter:title" || prop === "twitter:title")
    ) {
      twitterTitle = content;
    }
    if (
      !twitterDesc &&
      (name === "twitter:description" || prop === "twitter:description")
    ) {
      twitterDesc = content;
    }
  }

  const title = htmlTitle ?? ogTitle ?? twitterTitle;
  const description = metaDesc ?? twitterDesc;
  const resolvedOgDesc = ogDesc ?? twitterDesc;

  return {
    title,
    description,
    open_graph: resolvedOgDesc ? { description: resolvedOgDesc } : undefined,
  };
}

async function readHeadBytes(response: Response): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  const latin1 = new TextDecoder("latin1");
  let tail = "";

  try {
    while (total < MAX_HEAD_BYTES) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = MAX_HEAD_BYTES - total;
      const slice =
        value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(slice);
      total += slice.byteLength;

      // 一旦读完 </head> 立即终止下载，无需拉取完整网页正文
      const probe = tail + latin1.decode(slice);
      if (/<\/head\s*>/i.test(probe)) break;
      tail = probe.slice(-16);
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

/**
 * 服务端安全抓取并缓存书签元数据：
 * - 逐跳校验重定向目标与 DNS 解析结果（阻断重定向 SSRF、DNS 重绑定与 IPv4/IPv6 内网段）
 * - 流式仅读取前 64KB 并在 `</head>` 处立即截断，零第三方解析器漏洞
 */
export async function getBookmarkMeta(
  rawUrl: string,
): Promise<BookmarkMeta | null> {
  "use cache";
  cacheLife("days");
  cacheTag("bookmarks");

  const deadline = AbortSignal.timeout(FETCH_TIMEOUT_MS);
  let currentUrl = rawUrl;

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const safeTarget = await assertSafeTarget(currentUrl);
      if (!safeTarget) return null;

      const response = await fetch(safeTarget, {
        method: "GET",
        redirect: "manual",
        signal: deadline,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
          "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        await response.body?.cancel().catch(() => undefined);
        if (!location || hop === MAX_REDIRECTS) return null;
        currentUrl = new URL(location, safeTarget).toString();
        continue;
      }

      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return null;
      }

      const contentType = response.headers.get("content-type");
      if (
        contentType &&
        !/\b(?:text\/html|application\/xhtml\+xml)\b/i.test(contentType)
      ) {
        await response.body?.cancel().catch(() => undefined);
        return null;
      }

      const bytes = await readHeadBytes(response);
      if (bytes.byteLength === 0) return {};
      const html = decodeHtmlBuffer(bytes, contentType);
      return parseHeadMeta(html);
    }
    return null;
  } catch {
    return null;
  }
}
