/** Sitemap parsing, set diffing and freshness for G4. */

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

export function decodeXmlEntities(value) {
  return String(value ?? "").replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity] ?? match;
  });
}

function tagText(block, tag) {
  const match = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!match) return null;
  const value = decodeXmlEntities(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")).trim();
  return value === "" ? null : value;
}

function parseAttributes(tag) {
  const attrs = {};
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = re.exec(tag))) {
    attrs[match[1].toLowerCase()] = decodeXmlEntities(match[2] ?? match[3] ?? "");
  }
  return attrs;
}

function parseAlternates(block) {
  const alternates = [];
  const re = /<xhtml:link\b[^>]*>/gi;
  let match;
  while ((match = re.exec(block))) {
    const attrs = parseAttributes(match[0]);
    if (!attrs.hreflang || !attrs.href) continue;
    alternates.push({ hreflang: attrs.hreflang, href: attrs.href });
  }
  return alternates;
}

function latestTimestamp(values) {
  let latest = null;
  let latestMs = -Infinity;
  for (const value of values) {
    if (!value) continue;
    const ms = Date.parse(value);
    if (!Number.isFinite(ms)) continue;
    if (ms > latestMs) {
      latestMs = ms;
      latest = value;
    }
  }
  return latest;
}

/** Extract URLs (urlset) or child sitemaps (sitemapindex) from sitemap XML. */
export function extractSitemap(xml) {
  const text = typeof xml === "string" ? xml.replace(/^\uFEFF/, "") : "";
  if (/<sitemapindex\b/i.test(text)) {
    const sitemaps = [];
    const re = /<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi;
    let match;
    while ((match = re.exec(text))) {
      const loc = tagText(match[1], "loc");
      if (!loc) continue;
      sitemaps.push({ loc, lastmod: tagText(match[1], "lastmod") });
    }
    return {
      type: "sitemapindex",
      urls: [],
      sitemaps,
      lastmod: latestTimestamp(sitemaps.map((entry) => entry.lastmod)),
    };
  }
  if (/<urlset\b/i.test(text)) {
    const urls = [];
    const re = /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
    let match;
    while ((match = re.exec(text))) {
      const loc = tagText(match[1], "loc");
      if (!loc) continue;
      const block = match[1];
      urls.push({
        loc,
        lastmod: tagText(block, "lastmod"),
        alternates: parseAlternates(block),
      });
    }
    return {
      type: "urlset",
      urls,
      sitemaps: [],
      lastmod: latestTimestamp(urls.map((entry) => entry.lastmod)),
    };
  }
  return { type: "unknown", urls: [], sitemaps: [], lastmod: null };
}

/** Both-direction diff between the indexable set and sitemap URL list. */
export function diffSitemapUrls(expectedUrls, actualUrls) {
  const expected = [...new Set(expectedUrls)];
  const actualSet = new Set(actualUrls);
  const expectedSet = new Set(expectedUrls);
  const counts = new Map();
  for (const url of actualUrls) counts.set(url, (counts.get(url) ?? 0) + 1);
  const duplicates = [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([url]) => url)
    .sort();
  return {
    missing: expected.filter((url) => !actualSet.has(url)).sort(),
    extra: [...new Set(actualUrls)].filter((url) => !expectedSet.has(url)).sort(),
    duplicates,
  };
}

export function parseHttpDate(value) {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? new Date(ms) : null;
}

/**
 * Sitemap freshness: age since the job timestamp or Last-Modified header,
 * compared to 2x the declared revalidation interval. Missing inputs stay null.
 */
export function computeSitemapFreshness({ generatedAt, now = new Date(), revalidateSeconds }) {
  const base = { ageSeconds: null, limitSeconds: null, fresh: null, reason: null };
  if (!Number.isFinite(revalidateSeconds) || revalidateSeconds <= 0) {
    return { ...base, reason: "no declared revalidation interval" };
  }
  const limitSeconds = 2 * revalidateSeconds;
  if (generatedAt === null || generatedAt === undefined) {
    return { ...base, limitSeconds, reason: "no sitemap timestamp or Last-Modified header" };
  }
  const generatedMs = generatedAt instanceof Date ? generatedAt.getTime() : Date.parse(generatedAt);
  if (!Number.isFinite(generatedMs)) {
    return { ...base, limitSeconds, reason: "sitemap timestamp is invalid" };
  }
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(now);
  const ageSeconds = Math.floor((nowMs - generatedMs) / 1000);
  const fresh = ageSeconds >= -300 && ageSeconds <= limitSeconds;
  let reason = null;
  if (!fresh && ageSeconds < -300) reason = "sitemap timestamp is in the future";
  if (!fresh && ageSeconds > limitSeconds)
    reason = `sitemap age exceeds 2x revalidate (${limitSeconds}s)`;
  return { ageSeconds, limitSeconds, fresh, reason };
}
