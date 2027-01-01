/**
 * Pure nginx access-log parsing and aggregation for Growth Pulse.
 *
 * The docs host writes combined-format lines (`$remote_addr - $remote_user [$time_local]
 * "$request" $status $body_bytes_sent "$http_referer" "$http_user_agent"`). This module turns
 * those lines into a compact, deterministic summary: requests by user-agent class, agent-facing
 * endpoint fetches (`/r/*.json`, `*.md`, `llms*.txt`), AI and search crawlers, browser page
 * views and referrers. It also drops configured self IPs (GROWTH_IGNORE_IPS) from the counts.
 *
 * No network, filesystem or clock access: callers pass lines, `now`, `days` and `origin`.
 */
const DAY_MS = 24 * 60 * 60 * 1000;

const MONTHS = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

export const CLASSES = [
  "browser",
  "cli",
  "ai-agent",
  "search-bot",
  "social",
  "audit",
  "other",
  "unknown",
];

const AI_AGENT_PATTERNS = [
  [/claude-searchbot/i, "Claude-SearchBot"],
  [/claude-user/i, "Claude-User"],
  [/claudebot/i, "ClaudeBot"],
  [/anthropic/i, "Anthropic"],
  [/oai-searchbot/i, "OAI-SearchBot"],
  [/chatgpt-user/i, "ChatGPT-User"],
  [/gptbot/i, "GPTBot"],
  [/perplexitybot/i, "PerplexityBot"],
  [/perplexity-user/i, "Perplexity-User"],
  [/amazonbot/i, "Amazonbot"],
  [/meta-externalagent/i, "Meta-ExternalAgent"],
  [/google-extended/i, "Google-Extended"],
  [/applebot-extended/i, "Applebot-Extended"],
  [/ccbot/i, "CCBot"],
];

const SEARCH_BOT_PATTERNS = [
  [/google-inspectiontool/i, "Google-InspectionTool"],
  [/googlebot/i, "Googlebot"],
  [/bingpreview/i, "BingPreview"],
  [/bingbot/i, "Bingbot"],
  [/yandex/i, "YandexBot"],
  [/baiduspider/i, "Baiduspider"],
  [/duckduckbot/i, "DuckDuckBot"],
  [/applebot/i, "Applebot"],
  [/sogou/i, "Sogou"],
  [/petalbot/i, "PetalBot"],
  [/semrushbot/i, "SemrushBot"],
  [/ahrefsbot/i, "AhrefsBot"],
  [/mj12bot/i, "MJ12bot"],
  [/dotbot/i, "DotBot"],
  [/bytespider/i, "Bytespider"],
  [/360spider/i, "360Spider"],
  [/exabot/i, "Exabot"],
];

const SOCIAL_PATTERNS = [
  [/twitterbot/i, "Twitterbot"],
  [/facebookexternalhit/i, "facebookexternalhit"],
  [/slackbot/i, "Slackbot"],
  [/discordbot/i, "Discordbot"],
  [/telegrambot/i, "TelegramBot"],
  [/linkedinbot/i, "LinkedInBot"],
  [/whatsapp/i, "WhatsApp"],
  [/redditbot/i, "RedditBot"],
];

const ASSET_EXTENSIONS = new Set([
  "js",
  "mjs",
  "css",
  "map",
  "json",
  "txt",
  "xml",
  "png",
  "jpg",
  "jpeg",
  "svg",
  "ico",
  "gif",
  "webp",
  "avif",
  "woff",
  "woff2",
  "ttf",
  "mp4",
  "webm",
  "webmanifest",
]);

const AUDIT_RE = /(seo-audit|lighthouse|headlesschrome|playwright|puppeteer)/i;
const CLI_RE =
  /^(shadcn|curl|wget|python|go-http-client|node|undici|axios|npm|pnpm|httpx|libwww-perl|java|okhttp|httpclient|postman|insomnia|scrapy)/i;

const ACCESS_LINE_RE =
  /^(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d{3}) (\S+) "([^"]*)" "([^"]*)"(?: "([^"]*)")?/;
const REQUEST_RE = /^([A-Z]+) (\S+) [^ ]+$/;
const TIME_RE = /^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-])(\d{2})(\d{2})$/;

/** Classify a User-Agent string into one of CLASSES. */
export function classifyUserAgent(raw) {
  const ua = String(raw ?? "").trim();
  if (!ua || ua === "-") return "unknown";
  if (AI_AGENT_PATTERNS.some(([re]) => re.test(ua))) return "ai-agent";
  if (SEARCH_BOT_PATTERNS.some(([re]) => re.test(ua))) return "search-bot";
  if (SOCIAL_PATTERNS.some(([re]) => re.test(ua))) return "social";
  if (AUDIT_RE.test(ua)) return "audit";
  if (CLI_RE.test(ua) || /shadcn/i.test(ua)) return "cli";
  if (ua.toLowerCase().includes("mozilla/")) return "browser";
  return "other";
}

/** Return the known crawler name for a User-Agent, or "unknown". */
export function agentName(raw) {
  const ua = String(raw ?? "");
  for (const [re, name] of [...AI_AGENT_PATTERNS, ...SEARCH_BOT_PATTERNS, ...SOCIAL_PATTERNS]) {
    if (re.test(ua)) return name;
  }
  return "unknown";
}

/** Parse one combined-format nginx line; returns null when the line does not match. */
export function parseAccessLogLine(line) {
  const match = ACCESS_LINE_RE.exec(String(line ?? "").trim());
  if (!match) return null;
  const [, ip, timeText, request, status, bytes, referer, userAgent] = match;
  const time = TIME_RE.exec(timeText);
  if (!time) return null;
  const [, day, mon, year, hour, minute, second, sign, offHour, offMinute] = time;
  const month = MONTHS[mon];
  if (month === undefined) return null;
  const offsetMs = (sign === "-" ? -1 : 1) * (Number(offHour) * 60 + Number(offMinute)) * 60000;
  const parsedTime = new Date(
    Date.UTC(Number(year), month, Number(day), Number(hour), Number(minute), Number(second)) -
      offsetMs,
  );
  if (Number.isNaN(parsedTime.getTime())) return null;
  const req = REQUEST_RE.exec(request);
  if (!req) return null;
  return {
    ip,
    time: parsedTime,
    method: req[1],
    path: req[2].split("?")[0],
    status: Number(status),
    bytes: bytes === "-" ? 0 : Number(bytes),
    referer: referer === "-" ? "" : referer,
    userAgent: userAgent === "-" ? "" : userAgent,
  };
}

function isRegistryItem(path) {
  return /^\/r\/[^/]+\.json$/.test(path) && path !== "/r/registry.json";
}

function isMarkdownEndpoint(path) {
  return path.endsWith(".md") || /(^|\/)llms(-full)?\.txt$/.test(path);
}

function isSameSite(url, origin) {
  try {
    return new URL(url).hostname === new URL(origin).hostname;
  } catch {
    return url.startsWith(origin);
  }
}

function isPagePath(path) {
  if (path.startsWith("/_next/") || path.startsWith("/r/") || path.startsWith("/pagefind/")) {
    return false;
  }
  const lastSegment = path.slice(path.lastIndexOf("/") + 1);
  const dot = lastSegment.lastIndexOf(".");
  if (dot > 0) {
    const ext = lastSegment.slice(dot + 1).toLowerCase();
    if (ASSET_EXTENSIONS.has(ext)) return false;
  }
  return true;
}

function blankClassMap() {
  return Object.fromEntries(CLASSES.map((name) => [name, 0]));
}

function createStats() {
  return {
    requests: 0,
    ips: new Set(),
    byClass: Object.fromEntries(CLASSES.map((name) => [name, { requests: 0, ips: new Set() }])),
    registry: {
      itemFetches: 0,
      catalogFetches: 0,
      ips: new Set(),
      byClass: blankClassMap(),
      items: new Map(),
      itemIps: new Map(),
    },
    markdown: {
      fetches: 0,
      ips: new Set(),
      byClass: blankClassMap(),
      paths: new Map(),
    },
    aiAgents: new Map(),
    searchBots: new Map(),
    browser: {
      pageViews: 0,
      pages: new Map(),
      referers: new Map(),
    },
  };
}

function increment(map, key, by = 1) {
  map.set(key, (map.get(key) ?? 0) + by);
}

function record(stats, row, { origin }) {
  const cls = classifyUserAgent(row.userAgent);
  stats.requests += 1;
  stats.ips.add(row.ip);
  stats.byClass[cls].requests += 1;
  stats.byClass[cls].ips.add(row.ip);

  if (isRegistryItem(row.path) && row.status === 200) {
    stats.registry.itemFetches += 1;
    stats.registry.ips.add(row.ip);
    stats.registry.byClass[cls] += 1;
    increment(stats.registry.items, row.path.slice("/r/".length));
    increment(stats.registry.itemIps, row.ip);
  } else if (row.path === "/r/registry.json" && row.status === 200) {
    stats.registry.catalogFetches += 1;
    stats.registry.ips.add(row.ip);
  }

  if (isMarkdownEndpoint(row.path)) {
    stats.markdown.fetches += 1;
    stats.markdown.ips.add(row.ip);
    stats.markdown.byClass[cls] += 1;
    increment(stats.markdown.paths, row.path);
  }

  if (cls === "ai-agent") increment(stats.aiAgents, agentName(row.userAgent));
  if (cls === "search-bot") increment(stats.searchBots, agentName(row.userAgent));

  if (cls === "browser" && row.method === "GET" && row.status === 200 && isPagePath(row.path)) {
    stats.browser.pageViews += 1;
    increment(stats.browser.pages, row.path);
    if (row.referer && !isSameSite(row.referer, origin)) {
      increment(stats.browser.referers, row.referer);
    }
  }
}

function sortedCounts(map, limit = Infinity) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

function finalize(stats, origin) {
  const byClass = {};
  for (const cls of CLASSES) {
    byClass[cls] = {
      requests: stats.byClass[cls].requests,
      uniqueIps: stats.byClass[cls].ips.size,
    };
  }
  return {
    requests: stats.requests,
    uniqueIps: stats.ips.size,
    byClass,
    registry: {
      itemFetches: stats.registry.itemFetches,
      catalogFetches: stats.registry.catalogFetches,
      uniqueIps: stats.registry.ips.size,
      byClass: stats.registry.byClass,
      items: sortedCounts(stats.registry.items),
      ips: sortedCounts(stats.registry.itemIps),
    },
    markdown: {
      fetches: stats.markdown.fetches,
      uniqueIps: stats.markdown.ips.size,
      byClass: stats.markdown.byClass,
      paths: sortedCounts(stats.markdown.paths),
    },
    aiAgents: sortedCounts(stats.aiAgents),
    searchBots: sortedCounts(stats.searchBots),
    browser: {
      pageViews: stats.browser.pageViews,
      pages: sortedCounts(stats.browser.pages),
      referers: sortedCounts(stats.browser.referers),
      origin,
    },
  };
}

/**
 * Aggregate raw access-log lines into current and previous windows of `days` length.
 *
 * Lines from IPs in `ignoreIps` are counted only under `ignored` and excluded everywhere else.
 */
export function summarizeAccessLogs(lines, options = {}) {
  const {
    now = new Date(),
    days = 7,
    ignoreIps = [],
    origin = "https://bdesign.bignose.xyz",
  } = options;
  const nowMs = now.getTime();
  const windowMs = days * DAY_MS;
  const currentFrom = nowMs - windowMs;
  const previousFrom = nowMs - 2 * windowMs;
  const ignore = new Set(ignoreIps);

  const current = createStats();
  const previous = createStats();
  const ignoredIps = new Set();
  let ignoredRequests = 0;
  let parsed = 0;
  let parseFailures = 0;
  let outOfRange = 0;
  let firstSeen = null;
  let lastSeen = null;

  for (const line of lines) {
    if (!String(line).trim()) continue;
    const row = parseAccessLogLine(line);
    if (!row) {
      parseFailures += 1;
      continue;
    }
    parsed += 1;
    if (firstSeen === null || row.time < firstSeen) firstSeen = row.time;
    if (lastSeen === null || row.time > lastSeen) lastSeen = row.time;
    if (ignore.has(row.ip)) {
      ignoredRequests += 1;
      ignoredIps.add(row.ip);
      continue;
    }
    const timeMs = row.time.getTime();
    if (timeMs >= currentFrom && timeMs <= nowMs) {
      record(current, row, { origin });
    } else if (timeMs >= previousFrom && timeMs < currentFrom) {
      record(previous, row, { origin });
    } else {
      outOfRange += 1;
    }
  }

  return {
    days,
    parsed,
    parseFailures,
    outOfRange,
    firstSeen: firstSeen ? firstSeen.toISOString() : null,
    lastSeen: lastSeen ? lastSeen.toISOString() : null,
    ignored: { requests: ignoredRequests, uniqueIps: ignoredIps.size },
    windows: {
      current: {
        from: new Date(currentFrom).toISOString(),
        to: new Date(nowMs).toISOString(),
      },
      previous: {
        from: new Date(previousFrom).toISOString(),
        to: new Date(currentFrom).toISOString(),
      },
    },
    current: finalize(current, origin),
    previous: finalize(previous, origin),
  };
}
