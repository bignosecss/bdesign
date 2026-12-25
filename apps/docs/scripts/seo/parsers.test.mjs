import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCurlVersion, parseCurlWriteOut, parseHeaderBlocks } from "./lib/fetch.mjs";
import { buildG2 } from "./lib/gates-index-head.mjs";
import {
  extractPageSignals,
  hasNoindexDirective,
  looksLikeNotFoundPage,
  resolveHref,
} from "./lib/html.mjs";
import { comparableUrl, validateRedirectCase, validateRedirectFixture } from "./lib/redirects.mjs";
import {
  collectDisallowViolations,
  findTokenDisallowedPaths,
  isAllowed,
  parseRobots,
} from "./lib/robots.mjs";
import {
  computeSitemapFreshness,
  diffSitemapUrls,
  extractSitemap,
  parseHttpDate,
} from "./lib/sitemap.mjs";

const ORIGIN = "https://bdesign.bignose.xyz";

test("HTML parser extracts raw head signals, JSON-LD and visible text", () => {
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<title>Button · bdesign</title>
<meta name="description" content="触发一个动作；导航请用链接。">
<meta property="og:title" content="Button · bdesign">
<meta property="og:description" content="触发一个动作；导航请用链接。">
<meta property="og:image" content="https://bdesign.bignose.xyz/opengraph-image.png">
<meta name="robots" content="index, follow">
<link rel="canonical" href="/zh/docs/components/button/">
<link rel="alternate" hreflang="en" href="/docs/components/button/">
<link rel="alternate" hreflang="zh-CN" href="/zh/docs/components/button/">
<link rel="alternate" hreflang="x-default" href="/docs/components/button/">
<link rel="alternate" type="text/markdown" href="/zh/docs/components/button.md">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","name":"Button"}</script>
<script>window.secret = "hidden script";</script>
<style>.x { content: "hidden css"; }</style>
</head>
<body><h1>Button</h1><p>触发一个动作；导航请用链接。</p><div hidden>secret hidden</div></body>
</html>`;
  const signals = extractPageSignals(html);
  assert.equal(signals.title, "Button · bdesign");
  assert.equal(signals.description, "触发一个动作；导航请用链接。");
  assert.deepEqual(signals.og, {
    title: "Button · bdesign",
    description: "触发一个动作；导航请用链接。",
    image: "https://bdesign.bignose.xyz/opengraph-image.png",
  });
  assert.deepEqual(signals.canonicalHrefs, ["/zh/docs/components/button/"]);
  assert.equal(signals.htmlLang, "zh-CN");
  assert.equal(signals.noindex, false);
  assert.deepEqual(signals.hreflangs, [
    { hreflang: "en", href: "/docs/components/button/" },
    { hreflang: "zh-CN", href: "/zh/docs/components/button/" },
    { hreflang: "x-default", href: "/docs/components/button/" },
  ]);
  assert.deepEqual(signals.markdownAlternates, ["/zh/docs/components/button.md"]);
  assert.equal(signals.jsonLdBlocks.length, 1);
  assert.match(signals.jsonLdBlocks[0], /"@type":"WebPage"/);
  assert.ok(signals.rawText.includes("Button"));
  assert.ok(signals.rawText.includes("触发一个动作"));
  assert.ok(!signals.rawText.includes("hidden script"));
  assert.ok(!signals.rawText.includes("hidden css"));
  assert.ok(!signals.rawText.includes("secret hidden"));
  assert.equal(signals.rawTextLength, signals.rawText.length);
  assert.equal(signals.looksNotFound, false);
});

test("HTML parser counts duplicate canonicals and reports missing data as null", () => {
  const duplicate = extractPageSignals(
    `<html><head><link rel="canonical" href="https://x/a/"><link rel="canonical" href="https://x/b/"></head><body>ok</body></html>`,
  );
  assert.equal(duplicate.canonicalHrefs.length, 2);

  const empty = extractPageSignals(
    `<html><head><title></title><meta name="description" content=""></head><body></body></html>`,
  );
  assert.equal(empty.title, null);
  assert.equal(empty.description, null);
  assert.equal(empty.canonicalHrefs.length, 0);
  assert.equal(empty.og.title, null);
  assert.equal(empty.og.image, null);
  assert.equal(empty.jsonLdBlocks.length, 0);
  assert.equal(empty.rawTextLength, 0);
  assert.equal(extractPageSignals("").rawTextLength, 0);
});

test("noindex directives and soft-404 copy detection", () => {
  assert.equal(hasNoindexDirective("noindex, follow"), true);
  assert.equal(hasNoindexDirective("NOINDEX"), true);
  assert.equal(hasNoindexDirective("none"), true);
  assert.equal(hasNoindexDirective("index, follow"), false);
  assert.equal(hasNoindexDirective("googlebot: noindex"), true);
  const noindexPage = extractPageSignals(
    `<html><head><meta name="robots" content="noindex"></head><body>not found</body></html>`,
  );
  assert.equal(noindexPage.noindex, true);
  assert.equal(looksLikeNotFoundPage({ title: "页面不存在 · bdesign", rawText: "" }), true);
  assert.equal(looksLikeNotFoundPage({ title: "Page not found", rawText: "" }), true);
  assert.equal(looksLikeNotFoundPage({ title: "Button · bdesign", rawText: "Button" }), false);
  assert.equal(resolveHref("/docs/", `${ORIGIN}/zh/`), `${ORIGIN}/docs/`);
  assert.equal(resolveHref("https://example.com/x", `${ORIGIN}/`), "https://example.com/x");
  assert.equal(resolveHref("", `${ORIGIN}/`), null);
});

function g2Record(path, overrides = {}) {
  const url = `${ORIGIN}${path}`;
  return {
    url,
    path,
    status: 200,
    finalUrl: url,
    redirectChain: [],
    fetchError: null,
    title: `Title ${path}`,
    description: `Description ${path}`,
    canonicalCount: 1,
    canonical: url,
    canonicalStatus: 200,
    canonicalFetchError: null,
    og: {
      title: `Title ${path}`,
      description: `Description ${path}`,
      image: `${ORIGIN}/og.png`,
      imageStatus: 200,
    },
    ogImageError: null,
    htmlLang: "en",
    rawTextLength: 1000,
    hreflangs: [],
    markdownAlternates: [],
    noindex: false,
    ...overrides,
  };
}

test("canonical uniqueness and title/description uniqueness fail G2", () => {
  const urlSet = { defaultLocale: "en", locales: ["en"], zhPrefix: null, requireHreflang: false };
  const good = [g2Record("/a/"), g2Record("/b/")];
  const okGate = buildG2({ records: good, urlSet, siteOrigin: ORIGIN });
  assert.equal(okGate.result, "pass");
  assert.equal(okGate.checks.find((check) => check.name === "canonical-count-one").result, "pass");

  const duplicateTitles = [g2Record("/a/", { title: "Same" }), g2Record("/b/", { title: "Same" })];
  const titleGate = buildG2({ records: duplicateTitles, urlSet, siteOrigin: ORIGIN });
  assert.equal(titleGate.checks.find((check) => check.name === "title-unique").result, "fail");

  const duplicateDescriptions = [
    g2Record("/a/", { description: "Same" }),
    g2Record("/b/", { description: "Same" }),
  ];
  const descriptionGate = buildG2({ records: duplicateDescriptions, urlSet, siteOrigin: ORIGIN });
  assert.equal(
    descriptionGate.checks.find((check) => check.name === "description-unique").result,
    "fail",
  );

  const doubleCanonical = [g2Record("/a/", { canonicalCount: 2 }), g2Record("/b/")];
  const countGate = buildG2({ records: doubleCanonical, urlSet, siteOrigin: ORIGIN });
  assert.equal(
    countGate.checks.find((check) => check.name === "canonical-count-one").result,
    "fail",
  );
  assert.equal(countGate.result, "fail");

  const crossCanonical = [g2Record("/a/", { canonical: `${ORIGIN}/b/` }), g2Record("/b/")];
  const selfGate = buildG2({ records: crossCanonical, urlSet, siteOrigin: ORIGIN });
  assert.equal(selfGate.checks.find((check) => check.name === "canonical-self").result, "fail");

  const brokenTarget = [g2Record("/a/", { canonicalStatus: 404 }), g2Record("/b/")];
  const targetGate = buildG2({ records: brokenTarget, urlSet, siteOrigin: ORIGIN });
  assert.equal(
    targetGate.checks.find((check) => check.name === "canonical-target-200").result,
    "fail",
  );
});

test("hreflang and markdown alternate checks run for bilingual URL sets", () => {
  const urlSet = {
    defaultLocale: "en",
    locales: ["en", "zh-CN"],
    zhPrefix: "/zh",
    requireHreflang: true,
  };
  const records = [
    g2Record("/a/", {
      hreflangs: [
        { hreflang: "en", href: `${ORIGIN}/a/` },
        { hreflang: "zh-CN", href: `${ORIGIN}/zh/a/` },
        { hreflang: "x-default", href: `${ORIGIN}/a/` },
      ],
      markdownAlternates: [{ href: `${ORIGIN}/a.md`, status: 200, error: null }],
    }),
    g2Record("/zh/a/", {
      htmlLang: "zh-CN",
      hreflangs: [
        { hreflang: "en", href: `${ORIGIN}/a/` },
        { hreflang: "zh-CN", href: `${ORIGIN}/zh/a/` },
        { hreflang: "x-default", href: `${ORIGIN}/a/` },
      ],
      markdownAlternates: [{ href: `${ORIGIN}/zh/a.md`, status: 200, error: null }],
    }),
  ];
  const good = buildG2({ records, urlSet, siteOrigin: ORIGIN });
  assert.equal(good.checks.find((check) => check.name === "hreflang-alternates").result, "pass");
  assert.equal(good.checks.find((check) => check.name === "markdown-alternates").result, "pass");

  const broken = [
    g2Record("/a/", {
      hreflangs: [{ hreflang: "en", href: `${ORIGIN}/a/` }],
      markdownAlternates: [{ href: `${ORIGIN}/a.md`, status: 404, error: null }],
    }),
  ];
  const bad = buildG2({ records: broken, urlSet, siteOrigin: ORIGIN });
  assert.equal(bad.checks.find((check) => check.name === "hreflang-alternates").result, "fail");
  assert.equal(bad.checks.find((check) => check.name === "markdown-alternates").result, "fail");
});

test("sitemap XML extraction handles urlset, xhtml links, sitemapindex and entities", () => {
  const urlset = extractSitemap(`<?xml version="1.0"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>https://example.com/a/</loc><lastmod>2026-12-01</lastmod>
<xhtml:link rel="alternate" hreflang="en" href="https://example.com/a/"/>
<xhtml:link rel="alternate" hreflang="zh-CN" href="https://example.com/zh/a/"/>
</url>
<url><loc>https://example.com/b/?x=1&amp;y=2</loc></url>
</urlset>`);
  assert.equal(urlset.type, "urlset");
  assert.equal(urlset.urls.length, 2);
  assert.equal(urlset.urls[0].loc, "https://example.com/a/");
  assert.equal(urlset.urls[0].alternates.length, 2);
  assert.equal(urlset.urls[1].loc, "https://example.com/b/?x=1&y=2");
  assert.equal(urlset.lastmod, "2026-12-01");

  const index = extractSitemap(
    `<sitemapindex><sitemap><loc>https://example.com/s1.xml</loc><lastmod>2026-12-02</lastmod></sitemap></sitemapindex>`,
  );
  assert.equal(index.type, "sitemapindex");
  assert.equal(index.sitemaps.length, 1);
  assert.equal(index.sitemaps[0].loc, "https://example.com/s1.xml");
  assert.equal(extractSitemap("<not-a-sitemap/>").type, "unknown");
  assert.equal(extractSitemap("").type, "unknown");
});

test("sitemap diff is bidirectional and detects duplicates", () => {
  const diff = diffSitemapUrls(
    ["https://x/a/", "https://x/b/", "https://x/c/"],
    ["https://x/b/", "https://x/a/", "https://x/a/", "https://x/d/"],
  );
  assert.deepEqual(diff.missing, ["https://x/c/"]);
  assert.deepEqual(diff.extra, ["https://x/d/"]);
  assert.deepEqual(diff.duplicates, ["https://x/a/"]);
  assert.deepEqual(diffSitemapUrls(["https://x/a/"], ["https://x/a/"]), {
    missing: [],
    extra: [],
    duplicates: [],
  });
});

test("sitemap freshness uses 2x revalidate and stays unmeasured without inputs", () => {
  const now = new Date("2026-12-25T00:00:00Z");
  const fresh = computeSitemapFreshness({
    generatedAt: "2026-12-20T00:00:00Z",
    now,
    revalidateSeconds: 7 * 86400,
  });
  assert.equal(fresh.fresh, true);
  assert.equal(fresh.ageSeconds, 5 * 86400);
  assert.equal(fresh.limitSeconds, 14 * 86400);
  const stale = computeSitemapFreshness({
    generatedAt: "2026-12-20T00:00:00Z",
    now,
    revalidateSeconds: 86400,
  });
  assert.equal(stale.fresh, false);
  assert.equal(
    computeSitemapFreshness({ generatedAt: null, now, revalidateSeconds: 100 }).fresh,
    null,
  );
  assert.equal(
    computeSitemapFreshness({ generatedAt: new Date(), now, revalidateSeconds: null }).fresh,
    null,
  );
  assert.equal(
    parseHttpDate("Thu, 24 Dec 2026 14:23:03 GMT").toISOString(),
    "2026-12-24T14:23:03.000Z",
  );
  assert.equal(parseHttpDate("not a date"), null);
});

test("robots.txt matching handles groups, longest match, wildcards and anchors", () => {
  const parsed = parseRobots(`User-agent: *
Disallow: /private/
Allow: /private/public/
Disallow: /*.pdf$
Disallow:
# comment

User-agent: Googlebot
Disallow: /docs/
Allow: /docs/components/button/

Sitemap: https://example.com/sitemap.xml
`);
  assert.deepEqual(parsed.sitemaps, ["https://example.com/sitemap.xml"]);
  assert.equal(isAllowed(parsed, "/docs/", "*"), true);
  assert.equal(isAllowed(parsed, "/private/x", "*"), false);
  assert.equal(isAllowed(parsed, "/private/public/x", "*"), true);
  assert.equal(isAllowed(parsed, "/docs/x", "Googlebot"), false);
  assert.equal(isAllowed(parsed, "/docs/components/button/", "Googlebot"), true);
  assert.equal(isAllowed(parsed, "/file.pdf", "*"), false);
  assert.equal(isAllowed(parsed, "/file.pdf?x=1", "*"), true);
  assert.equal(isAllowed(parsed, "/anything/", "UnknownBot"), true);
  assert.equal(isAllowed(null, "/anything/"), true);

  const violations = collectDisallowViolations(parsed, [
    "/private/x",
    "/docs/x",
    "/docs/components/button/",
  ]);
  assert.deepEqual(violations.map((item) => item.path).sort(), ["/docs/x", "/private/x"]);
  assert.deepEqual(
    findTokenDisallowedPaths(parsed, "Googlebot", ["/docs/", "/docs/components/button/"]),
    ["/docs/"],
  );

  const emptyDisallow = parseRobots("User-agent: *\nDisallow:\n");
  assert.equal(isAllowed(emptyDisallow, "/anything/", "*"), true);
});

test("redirect chain validation enforces 301/308, one hop, target equality and 200", () => {
  const source = `${ORIGIN}/docs/components/button/`;
  const target = `${ORIGIN}/zh/docs/components/button/`;
  const redirect = (status, location = target) => [{ url: source, status, location }];

  assert.equal(
    validateRedirectCase({
      expectedTargetUrl: target,
      chain: redirect(301),
      finalUrl: target,
      finalStatus: 200,
    }).pass,
    true,
  );
  assert.equal(
    validateRedirectCase({
      expectedTargetUrl: target,
      chain: redirect(308),
      finalUrl: target,
      finalStatus: 200,
    }).pass,
    true,
  );
  const noRedirect = validateRedirectCase({
    expectedTargetUrl: target,
    chain: [],
    finalUrl: source,
    finalStatus: 200,
  });
  assert.equal(noRedirect.pass, false);
  assert.ok(noRedirect.problems.some((problem) => problem.startsWith("no-redirect")));

  const temporary = validateRedirectCase({
    expectedTargetUrl: target,
    chain: redirect(302),
    finalUrl: target,
    finalStatus: 200,
  });
  assert.equal(temporary.pass, false);
  assert.ok(temporary.problems.some((problem) => problem.startsWith("first-hop-status-302")));

  const twoHops = validateRedirectCase({
    expectedTargetUrl: target,
    chain: [
      { url: source, status: 301, location: `${ORIGIN}/docs/components/button` },
      { url: `${ORIGIN}/docs/components/button`, status: 301, location: target },
    ],
    finalUrl: target,
    finalStatus: 200,
  });
  assert.equal(twoHops.pass, false);
  assert.ok(twoHops.problems.some((problem) => problem.startsWith("chain-too-long")));

  const wrongTarget = validateRedirectCase({
    expectedTargetUrl: target,
    chain: redirect(301, `${ORIGIN}/docs/components/button/`),
    finalUrl: `${ORIGIN}/docs/components/button/`,
    finalStatus: 200,
  });
  assert.ok(wrongTarget.problems.some((problem) => problem.startsWith("location-mismatch")));

  const missingTarget = validateRedirectCase({
    expectedTargetUrl: target,
    chain: redirect(301),
    finalUrl: target,
    finalStatus: 404,
  });
  assert.ok(missingTarget.problems.some((problem) => problem.startsWith("target-status-404")));

  assert.equal(comparableUrl(`${target}#section`), target);
  const fixture = {
    cases: [
      { source: "/a/", target: "/b/", kind: "k" },
      { source: "/a/", target: "/b/", kind: "k" },
    ],
  };
  assert.equal(validateRedirectFixture(fixture).valid, false);
  assert.equal(
    validateRedirectFixture({ cases: [{ source: "/a/", target: "/missing/" }] }, ["/b/"]).valid,
    false,
  );
});

test("curl output parsers handle proxy header blocks and write-out fields", () => {
  const headers = parseHeaderBlocks(
    "HTTP/1.1 200 Connection established\r\n\r\nHTTP/2 200\r\ncontent-type: text/html\r\nlocation: /zh/\r\nset-cookie: a=1\r\nset-cookie: b=2\r\n\r\n",
  );
  assert.equal(headers["content-type"], "text/html");
  assert.equal(headers.location, "/zh/");
  assert.equal(headers["set-cookie"], "a=1, b=2");
  const curlOut = parseCurlWriteOut("200\t0.154\t12345\thttps://x/\thttps://x/y\ttext/html");
  assert.deepEqual(curlOut, {
    status: 200,
    ttfbMs: 154,
    bytes: 12345,
    effectiveUrl: "https://x/",
    redirectUrl: "https://x/y",
    contentType: "text/html",
  });
  assert.equal(parseCurlWriteOut("000\t0.001\t0\thttps://x/\t\t").status, null);
  assert.equal(parseCurlVersion("curl 8.5.0 (x86_64-pc-linux-gnu)\nrelease-date: x"), "8.5.0");
  assert.equal(parseCurlVersion("nonsense"), null);
});
