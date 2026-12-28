const decode = (value: string) =>
  value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x2F;/gi, "/").replace(/&#47;/g, "/");

/** Devuelve la imagen de vista previa (og:image o similar) como URL https absoluta. */
export function findImage(html: string, baseUrl: string): string | null {
  const wanted = ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"];
  const found = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = new Map(
      [...tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), m[3] ?? m[4]]),
    );
    const key = (attrs.get("property") ?? attrs.get("name"))?.toLowerCase();
    const content = attrs.get("content");
    if (key && content && !found.has(key)) found.set(key, content);
  }
  const raw = wanted.map((key) => found.get(key)).find(Boolean);
  if (!raw) return null;
  try {
    const url = new URL(decode(raw), baseUrl);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" && url.href.length <= 2000 ? url.href : null;
  } catch {
    return null;
  }
}

const isPrivateIp = (ip: string) =>
  /^(0|10|127)\./.test(ip) ||
  /^169\.254\./.test(ip) ||
  /^192\.168\./.test(ip) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip) ||
  /^(::|f[cd]|fe80)/i.test(ip);

/** Solo sitios públicos: nada de IPs, localhost ni nombres internos. */
export function isPublicUrl(url: URL): boolean {
  const host = url.hostname;
  return (
    ["http:", "https:"].includes(url.protocol) &&
    !url.port &&
    !url.username &&
    host.includes(".") &&
    !host.startsWith("[") &&
    !/^[\d.]+$/.test(host) &&
    !/\.(local|internal|localhost)$/i.test(host)
  );
}

export { isPrivateIp };
