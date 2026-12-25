import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { botManifestStatus, validateBotManifest } from "./lib/bots.mjs";
import { validateRedirectFixture } from "./lib/redirects.mjs";
import { requiredTypeGroupsForPath } from "./lib/schema.mjs";
import {
  expectedHreflangs,
  expectedLocale,
  hashUrlSet,
  mirrorPath,
  mirrorPaths,
  toFetchUrl,
  toLogicalUrl,
  validateUrlSet,
} from "./lib/urls.mjs";

const read = (name) => readFileSync(new URL(`../../seo/${name}`, import.meta.url), "utf8");
const readJson = (name) => JSON.parse(read(name));
const current = readJson("urls.current.json");
const target = readJson("urls.target.json");
const redirects = readJson("redirects.json");
const bots = readJson("bots.json");
const cwv = readJson("cwv-urls.json");
const config = readJson("config.json");
const unknownPaths = read("unknown-paths.txt")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);

test("urls.current.json is the 49-route current production set", () => {
  assert.equal(validateUrlSet(current).valid, true);
  assert.equal(current.name, "current");
  assert.equal(current.requireHreflang, false);
  assert.equal(current.requireRobotsTxt, false);
  assert.equal(current.urls.length, 49);
  assert.equal(new Set(current.urls).size, 49);
  assert.equal(current.urls[0], "/");
  for (const path of current.urls) {
    assert.match(path, /^\/(?:[a-z0-9-]+\/)*$/);
  }
  const count = (pattern) => current.urls.filter((path) => pattern.test(path)).length;
  assert.equal(count(/^\/$/), 1);
  assert.equal(count(/^\/docs\/$/), 1);
  assert.equal(count(/^\/docs\/getting-started\/$/), 1);
  assert.equal(count(/^\/docs\/foundations\/$/), 1);
  assert.equal(count(/^\/docs\/foundations\/[^/]+\/$/), 6);
  assert.equal(count(/^\/docs\/components\/$/), 1);
  assert.equal(count(/^\/docs\/components\/[^/]+\/$/), 33);
  assert.equal(count(/^\/docs\/patterns\/[^/]+\/$/), 2);
  assert.equal(count(/^\/docs\/resources\/[^/]+\/$/), 3);
  assert.ok(current.urls.includes("/docs/components/chat/"));
  assert.ok(current.urls.includes("/docs/patterns/forms/"));
});

test("urls.target.json is the 98-URL en root + /zh mirror set", () => {
  assert.equal(validateUrlSet(target).valid, true);
  assert.equal(target.name, "target");
  assert.equal(target.requireHreflang, true);
  assert.equal(target.requireRobotsTxt, true);
  assert.equal(target.urls.length, 98);
  assert.equal(new Set(target.urls).size, 98);
  assert.deepEqual(target.urls.slice(0, 49), current.urls);
  assert.deepEqual(target.urls.slice(49), mirrorPaths(current.urls, "/zh"));
  assert.equal(mirrorPath("/"), "/zh/");
  assert.equal(mirrorPath("/zh/"), "/");
  assert.equal(mirrorPath("/docs/components/button/"), "/zh/docs/components/button/");
  assert.equal(mirrorPath("/zh/docs/components/button/"), "/docs/components/button/");
  assert.equal(expectedLocale("/", target), "en");
  assert.equal(expectedLocale("/zh/", target), "zh-CN");
  assert.equal(expectedLocale("/zh/docs/", target), "zh-CN");
  assert.equal(expectedLocale("/docs/", target), "en");
  assert.equal(expectedLocale("/", current), "zh-CN");
});

test("hreflang expectations are en, zh-CN and x-default = English", () => {
  const origin = "https://bdesign.bignose.xyz";
  assert.deepEqual(expectedHreflangs("/docs/components/button/", target, origin), [
    { hreflang: "en", href: `${origin}/docs/components/button/` },
    { hreflang: "zh-CN", href: `${origin}/zh/docs/components/button/` },
    { hreflang: "x-default", href: `${origin}/docs/components/button/` },
  ]);
  assert.deepEqual(expectedHreflangs("/zh/docs/components/button/", target, origin), [
    { hreflang: "en", href: `${origin}/docs/components/button/` },
    { hreflang: "zh-CN", href: `${origin}/zh/docs/components/button/` },
    { hreflang: "x-default", href: `${origin}/docs/components/button/` },
  ]);
  assert.deepEqual(expectedHreflangs("/", target, origin), [
    { hreflang: "en", href: `${origin}/` },
    { hreflang: "zh-CN", href: `${origin}/zh/` },
    { hreflang: "x-default", href: `${origin}/` },
  ]);
  assert.deepEqual(expectedHreflangs("/docs/", current, origin), []);
});

test("URL set hash is order-independent and changes with the set", () => {
  const origin = "https://bdesign.bignose.xyz";
  const urls = target.urls.map((path) => `${origin}${path}`);
  const a = hashUrlSet(urls);
  const b = hashUrlSet([...urls].reverse());
  const c = hashUrlSet(urls.slice(0, -1));
  assert.match(a, /^sha256:[0-9a-f]{64}$/);
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test("origin mapping swaps production and local fetch origins only", () => {
  const ctx = {
    siteOrigin: "https://bdesign.bignose.xyz",
    fetchOrigin: "http://127.0.0.1:4173",
  };
  assert.equal(
    toFetchUrl("https://bdesign.bignose.xyz/docs/components/button/?x=1", ctx),
    "http://127.0.0.1:4173/docs/components/button/?x=1",
  );
  assert.equal(
    toFetchUrl("https://example.com/opengraph.png", ctx),
    "https://example.com/opengraph.png",
  );
  assert.equal(
    toLogicalUrl("http://127.0.0.1:4173/zh/docs/", ctx),
    "https://bdesign.bignose.xyz/zh/docs/",
  );
  assert.equal(
    toLogicalUrl("https://bdesign.bignose.xyz/zh/docs/", ctx),
    "https://bdesign.bignose.xyz/zh/docs/",
  );
  assert.equal(
    toFetchUrl("https://bdesign.bignose.xyz/", { ...ctx, fetchOrigin: ctx.siteOrigin }),
    "https://bdesign.bignose.xyz/",
  );
});

test("unknown-paths.txt has >=100 unique, versioned, non-colliding paths", () => {
  assert.ok(unknownPaths.length >= 100, `only ${unknownPaths.length} unknown paths`);
  assert.equal(new Set(unknownPaths).size, unknownPaths.length);
  for (const path of unknownPaths) {
    assert.ok(path.startsWith("/"), path);
    assert.ok(!/\s/.test(path), path);
    assert.ok(!path.includes("?") && !path.includes("#"), path);
  }
  const known = new Set([
    ...current.urls,
    ...target.urls,
    ...redirects.cases.map((item) => item.source),
  ]);
  for (const path of unknownPaths) {
    assert.ok(!known.has(path), `unknown path collides with known URL: ${path}`);
  }
  assert.ok(
    unknownPaths.some((path) => /^\/[a-z0-9-]+\/$/.test(path)),
    "root-level sample",
  );
  assert.ok(unknownPaths.some((path) => path.startsWith("/docs/") && !path.includes("/zh/")));
  assert.ok(unknownPaths.some((path) => path.startsWith("/zh/") && path !== "/zh/"));
  assert.ok(unknownPaths.some((path) => /\.(?:html|pdf|png|json|md)$/.test(path)));
  assert.ok(unknownPaths.some((path) => path.split("/").filter(Boolean).length >= 5));
  assert.ok(unknownPaths.some((path) => /[A-Z]/.test(path)));
  assert.ok(unknownPaths.some((path) => /%[0-9A-F]{2}/.test(path)));
});

test("redirects.json covers 48 old docs, 46 legacy aliases and 4 ai-chat cases", () => {
  assert.equal(validateRedirectFixture(redirects, target.urls).valid, true);
  assert.equal(redirects.cases.length, 98);
  assert.deepEqual(redirects.counts, {
    "old-chinese-doc": 48,
    "legacy-section": 46,
    "removed-page": 4,
  });
  const docsPaths = current.urls.filter((path) => path.startsWith("/docs/"));
  assert.equal(docsPaths.length, 48);
  const bySource = new Map(redirects.cases.map((item) => [item.source, item]));
  for (const source of docsPaths) {
    const item = bySource.get(source);
    assert.ok(item, `missing old Chinese redirect for ${source}`);
    assert.equal(item.target, mirrorPath(source, "/zh"));
    assert.equal(item.kind, "old-chinese-doc");
  }
  const legacy = redirects.cases.filter((item) => item.kind === "legacy-section");
  for (const item of legacy) {
    assert.match(item.source, /^\/(?:components|foundations|patterns|resources)\//);
    assert.equal(item.kind, "legacy-section");
  }
  assert.ok(bySource.has("/components/"));
  assert.ok(bySource.has("/components/button/"));
  assert.ok(bySource.has("/foundations/color/"));
  assert.ok(bySource.has("/patterns/forms/"));
  assert.ok(bySource.has("/resources/design-md/"));
  assert.ok(!bySource.has("/patterns/"));
  assert.ok(!bySource.has("/resources/"));
  for (const source of [
    "/patterns/ai-chat",
    "/patterns/ai-chat/",
    "/docs/patterns/ai-chat",
    "/docs/patterns/ai-chat/",
  ]) {
    assert.equal(bySource.get(source)?.target, "/zh/docs/components/chat/");
  }
  assert.equal(new Set(redirects.cases.map((item) => item.source)).size, 98);
  const targetSet = new Set(target.urls);
  for (const item of redirects.cases) assert.ok(targetSet.has(item.target), item.target);
});

test("bots.json is a dated manifest with separate citation and training bots", () => {
  assert.equal(validateBotManifest(bots).valid, true);
  assert.equal(bots.reviewedAt, "2026-12-25");
  assert.equal(bots.nextReviewAt, "2027-03-25");
  assert.equal(bots.reviewIntervalDays, 90);
  const citation = bots.citation.map((bot) => bot.name);
  const training = bots.training.map((bot) => bot.name);
  for (const name of [
    "Googlebot",
    "Bingbot",
    "OAI-SearchBot",
    "PerplexityBot",
    "Claude-SearchBot",
    "Claude-User",
  ]) {
    assert.ok(citation.includes(name), `missing citation bot ${name}`);
  }
  for (const name of ["GPTBot", "Google-Extended", "ClaudeBot", "CCBot", "Applebot-Extended"]) {
    assert.ok(training.includes(name), `missing training bot ${name}`);
  }
  for (const bot of [...bots.citation, ...bots.training]) {
    assert.ok(
      bot.token.length > 0 && bot.userAgent.length > 0 && bot.source.startsWith("https://"),
    );
  }
  const today = new Date("2026-12-25T12:00:00Z");
  assert.equal(botManifestStatus(bots, today).current, true);
  assert.equal(botManifestStatus(bots, new Date("2027-04-01T12:00:00Z")).current, false);
});

test("cwv-urls.json selects representative en/zh pairs for target and 4+ for current", () => {
  assert.ok(cwv.sets.current.length >= 4);
  assert.ok(cwv.sets.target.length >= 8);
  const currentSet = new Set(current.urls);
  const targetSet = new Set(target.urls);
  for (const path of cwv.sets.current) assert.ok(currentSet.has(path), path);
  for (const path of cwv.sets.target) assert.ok(targetSet.has(path), path);
  for (const en of [
    "/",
    "/docs/",
    "/docs/getting-started/",
    "/docs/components/button/",
    "/docs/foundations/color/",
  ]) {
    assert.ok(cwv.sets.target.includes(en), `missing ${en}`);
    assert.ok(cwv.sets.target.includes(mirrorPath(en, "/zh")), `missing zh pair for ${en}`);
  }
});

test("config.json declares page-aware JSON-LD types and strict visible fields", () => {
  assert.equal(config.siteOrigin, "https://bdesign.bignose.xyz");
  assert.ok(config.revalidateSeconds > 0);
  assert.equal(requiredTypeGroupsForPath(config.jsonLd.requiredTypeGroups, "/").length, 2);
  assert.equal(requiredTypeGroupsForPath(config.jsonLd.requiredTypeGroups, "/zh/").length, 2);
  assert.equal(requiredTypeGroupsForPath(config.jsonLd.requiredTypeGroups, "/docs/").length, 3);
  assert.equal(
    requiredTypeGroupsForPath(config.jsonLd.requiredTypeGroups, "/zh/docs/components/button/")
      .length,
    3,
  );
  assert.ok(config.jsonLd.visibleValueFields.includes("description"));
  assert.ok(config.jsonLd.visibleValueFields.includes("name"));
});
