import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyUserAgent, parseAccessLogLine, summarizeAccessLogs } from "./logs.mjs";

const CHROME_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const GOOGLEBOT_UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CLAUDEBOT_UA = "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)";

function line({
  ip = "203.0.113.10",
  time,
  request,
  status = 200,
  bytes = 100,
  referer = "-",
  ua,
}) {
  return `${ip} - - [${time}] "${request}" ${status} ${bytes} "${referer}" "${ua}"`;
}

test("classifyUserAgent maps known clients to classes", () => {
  assert.equal(classifyUserAgent(CHROME_UA), "browser");
  assert.equal(classifyUserAgent("shadcn"), "cli");
  assert.equal(classifyUserAgent("curl/8.5.0"), "cli");
  assert.equal(classifyUserAgent("node"), "cli");
  assert.equal(classifyUserAgent(CLAUDEBOT_UA), "ai-agent");
  assert.equal(
    classifyUserAgent("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2)"),
    "ai-agent",
  );
  assert.equal(classifyUserAgent(GOOGLEBOT_UA), "search-bot");
  assert.equal(classifyUserAgent("Mozilla/5.0 (compatible; Twitterbot/1.0)"), "social");
  assert.equal(classifyUserAgent("SEO-Audit/1.0"), "audit");
  assert.equal(
    classifyUserAgent("Mozilla/5.0 HeadlessChrome/160.0.8195.19 Safari/537.36"),
    "audit",
  );
  assert.equal(classifyUserAgent("-"), "unknown");
  assert.equal(classifyUserAgent(""), "unknown");
  assert.equal(classifyUserAgent("SomeClient/2.0"), "other");
});

test("parseAccessLogLine parses a combined log line with a timezone offset", () => {
  const parsed = parseAccessLogLine(
    '91.230.168.92 - - [01/Jan/2027:18:05:25 +0800] "GET /docs/getting-started/?q=1 HTTP/1.1" 200 169050 "-" "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:134.0) Gecko/20100101 Firefox/134.0"',
  );
  assert.ok(parsed);
  assert.equal(parsed.ip, "91.230.168.92");
  assert.equal(parsed.time.toISOString(), "2027-01-01T10:05:25.000Z");
  assert.equal(parsed.method, "GET");
  assert.equal(parsed.path, "/docs/getting-started/");
  assert.equal(parsed.status, 200);
  assert.equal(parsed.bytes, 169050);
  assert.equal(parsed.referer, "");
  assert.match(parsed.userAgent, /Firefox\/134\.0$/);
  assert.equal(parseAccessLogLine("garbage"), null);
  assert.equal(
    parseAccessLogLine('1.2.3.4 - - [01/Jan/2027:10:00:00 +0000] "-" 400 0 "-" "-"'),
    null,
  );
});

test("summarizeAccessLogs separates windows, classes, endpoints and ignored IPs", () => {
  const now = new Date("2027-01-01T12:00:00Z");
  const current = "01/Jan/2027:10:00:00 +0000";
  const currentOffset = "01/Jan/2027:18:00:00 +0800";
  const previous = "22/Dec/2026:10:00:00 +0000";
  const older = "01/Dec/2026:00:00:00 +0000";
  const lines = [
    line({
      ip: "203.0.113.10",
      time: current,
      request: "GET /r/button.json HTTP/1.1",
      ua: "shadcn",
    }),
    line({
      ip: "203.0.113.11",
      time: current,
      request: "GET /r/base.json HTTP/1.1",
      ua: "curl/8.5.0",
    }),
    line({
      ip: "198.51.100.1",
      time: current,
      request: "GET /r/registry.json HTTP/1.1",
      ua: "curl/8.5.0",
    }),
    line({
      ip: "66.249.66.1",
      time: currentOffset,
      request: "GET /zh/docs/components/subagent.md HTTP/1.1",
      ua: GOOGLEBOT_UA,
    }),
    line({
      ip: "160.79.104.10",
      time: current,
      request: "GET /llms-full.txt HTTP/1.1",
      ua: CLAUDEBOT_UA,
    }),
    line({
      ip: "66.249.66.1",
      time: current,
      request: "GET /r/%7Bname%7D.json HTTP/1.1",
      status: 404,
      ua: GOOGLEBOT_UA,
    }),
    line({
      ip: "198.51.100.5",
      time: current,
      request: "GET /docs/getting-started/ HTTP/2.0",
      referer: "https://news.ycombinator.com/",
      ua: CHROME_UA,
    }),
    line({
      ip: "198.51.100.6",
      time: current,
      request: "GET / HTTP/2.0",
      referer: "https://bdesign.bignose.xyz/docs/",
      ua: CHROME_UA,
    }),
    line({ ip: "198.51.100.7", time: current, request: "GET /icon.svg HTTP/1.1", ua: CHROME_UA }),
    line({ ip: "198.51.100.99", time: current, request: "GET / HTTP/1.1", ua: "SEO-Audit/1.0" }),
    line({
      ip: "192.0.2.50",
      time: current,
      request: "GET /r/card.json HTTP/1.1",
      ua: "shadcn",
    }),
    line({
      ip: "203.0.113.10",
      time: previous,
      request: "GET /r/button.json HTTP/1.1",
      ua: "shadcn",
    }),
    line({ ip: "203.0.113.12", time: older, request: "GET / HTTP/1.1", ua: "curl/8.5.0" }),
    "not a log line",
  ];

  const summary = summarizeAccessLogs(lines, {
    now,
    days: 7,
    ignoreIps: ["192.0.2.50"],
    origin: "https://bdesign.bignose.xyz",
  });

  assert.equal(summary.parsed, 13);
  assert.equal(summary.parseFailures, 1);
  assert.equal(summary.outOfRange, 1);
  assert.deepEqual(summary.ignored, { requests: 1, uniqueIps: 1 });
  assert.equal(summary.windows.current.from, "2026-12-25T12:00:00.000Z");
  assert.equal(summary.windows.previous.to, "2026-12-25T12:00:00.000Z");

  const stats = summary.current;
  assert.equal(stats.requests, 10);
  assert.equal(stats.uniqueIps, 9);
  assert.equal(stats.byClass.cli.requests, 3);
  assert.equal(stats.byClass["ai-agent"].requests, 1);
  assert.equal(stats.byClass["search-bot"].requests, 2);
  assert.equal(stats.byClass.audit.requests, 1);
  assert.equal(stats.byClass.browser.requests, 3);

  assert.equal(stats.registry.itemFetches, 2);
  assert.equal(stats.registry.catalogFetches, 1);
  assert.equal(stats.registry.uniqueIps, 3);
  assert.deepEqual(stats.registry.items, [
    { name: "base.json", count: 1 },
    { name: "button.json", count: 1 },
  ]);
  assert.deepEqual(stats.registry.byClass.cli, 2);

  assert.equal(stats.markdown.fetches, 2);
  assert.equal(stats.markdown.byClass["search-bot"], 1);
  assert.equal(stats.markdown.byClass["ai-agent"], 1);
  assert.deepEqual(stats.aiAgents, [{ name: "ClaudeBot", count: 1 }]);
  assert.deepEqual(stats.searchBots, [{ name: "Googlebot", count: 2 }]);

  assert.equal(stats.browser.pageViews, 2);
  assert.deepEqual(stats.browser.referers, [{ name: "https://news.ycombinator.com/", count: 1 }]);

  assert.equal(summary.previous.requests, 1);
  assert.equal(summary.previous.registry.itemFetches, 1);
  assert.equal(summary.previous.byClass.cli.requests, 1);
});
