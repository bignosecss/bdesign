import assert from "node:assert/strict";
import { test } from "node:test";
import { detectChallenge, validateBotManifest } from "./lib/bots.mjs";
import { extractLhrMetrics, median, summarizeLighthouseRuns } from "./lib/cwv.mjs";
import { robotsAllowCheck } from "./lib/gates-index-head.mjs";
import { buildG6, buildG7 } from "./lib/gates-perf-geo.mjs";
import { buildG5 } from "./lib/gates-schema.mjs";
import {
  buildJsonLdValidationHtml,
  fieldInventory,
  findMissingRequiredFields,
  findMissingRequiredTypes,
  findUnconsumedFields,
  findVisibilityFailures,
  parseJsonLdBlocks,
  parseSchemaValidatorResponse,
  requiredTypeGroupsForPath,
  validateWithSchemaOrg,
} from "./lib/schema.mjs";

const schemaContext = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "bdesign",
  url: "https://bdesign.bignose.xyz/",
};
const pageGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      name: "Button",
      description: "触发一个动作",
      inLanguage: "zh-CN",
      url: "https://bdesign.bignose.xyz/zh/docs/components/button/",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "文档",
          item: "https://bdesign.bignose.xyz/zh/docs/",
        },
      ],
    },
  ],
};

test("JSON-LD block parsing flattens @graph and counts parse errors", () => {
  const parsed = parseJsonLdBlocks([
    JSON.stringify(schemaContext),
    JSON.stringify(pageGraph),
    "{not json",
  ]);
  assert.equal(parsed.parseErrors.length, 1);
  assert.equal(parsed.parsed.length, 2);
  assert.deepEqual(parsed.types, ["WebSite", "WebPage", "BreadcrumbList", "ListItem"]);
  assert.equal(parsed.nodes.length, 4);
  assert.ok(parsed.objects.length >= 4);
  const fields = fieldInventory(parsed.objects);
  assert.ok(fields.includes("itemListElement"));
  assert.ok(fields.includes("@type"));
  const allInvalid = parseJsonLdBlocks(["oops"]);
  assert.equal(allInvalid.parsed.length, 0);
  assert.equal(allInvalid.parseErrors.length, 1);
  assert.deepEqual(allInvalid.types, []);
});

test("page-aware required type groups: breadcrumbs only on docs routes", () => {
  const groups = {
    default: [["WebSite"], ["WebPage", "TechArticle"]],
    docs: [["WebSite"], ["WebPage", "TechArticle"], ["BreadcrumbList"]],
  };
  assert.equal(requiredTypeGroupsForPath(groups, "/").length, 2);
  assert.equal(requiredTypeGroupsForPath(groups, "/zh/").length, 2);
  assert.equal(requiredTypeGroupsForPath(groups, "/docs/").length, 3);
  assert.equal(requiredTypeGroupsForPath(groups, "/zh/docs/components/button/").length, 3);
  assert.deepEqual(
    findMissingRequiredTypes(["WebSite", "WebPage"], requiredTypeGroupsForPath(groups, "/")),
    [],
  );
  assert.deepEqual(
    findMissingRequiredTypes(["WebSite", "WebPage"], requiredTypeGroupsForPath(groups, "/docs/")),
    [["BreadcrumbList"]],
  );
});

test("required fields, visibility and unconsumed field checks", () => {
  const parsed = parseJsonLdBlocks([JSON.stringify(schemaContext), JSON.stringify(pageGraph)]);
  assert.deepEqual(findMissingRequiredFields(parsed.nodes, { WebSite: ["name", "url"] }), []);
  const missing = findMissingRequiredFields(parsed.nodes, {
    WebSite: ["name", "url", "description"],
    ListItem: ["position", "name", "item"],
  });
  assert.deepEqual(missing, [{ type: "WebSite", missing: ["description"] }]);

  const objects = [
    { name: "Button", headline: "Button", description: "触发一个动作", url: "https://x/" },
  ];
  assert.deepEqual(findVisibilityFailures(objects, "Button 触发一个动作；导航请用链接。"), []);
  assert.deepEqual(findVisibilityFailures(objects, "button 触发一个动作"), []);
  assert.deepEqual(findVisibilityFailures(objects, "Button 只是一个按钮"), [
    { field: "description", value: "触发一个动作" },
  ]);
  assert.deepEqual(
    findUnconsumedFields([{ name: "x", url: "y", aggregateRating: {} }], ["name", "url"]),
    ["aggregateRating"],
  );
  assert.deepEqual(
    findUnconsumedFields([{ "@type": "Thing", "@id": "x", name: "x" }], ["name"]),
    [],
  );
});

test("validator HTML embedding escapes script closes and client parses prefix/retries", async () => {
  const html = buildJsonLdValidationHtml([
    { value: { "@type": "Thing", name: "</script><script>alert(1)</script>" } },
  ]);
  assert.equal(html.match(/<script type="application\/ld\+json">/g).length, 1);
  assert.ok(!html.includes("</script><script>"));
  assert.throws(() => parseSchemaValidatorResponse(')]}\'\n{"errors":[]}'));
  const parsed = parseSchemaValidatorResponse(
    ')]}\'\n{"totalNumErrors":0,"totalNumWarnings":2,"errors":[],"html":"echo"}',
  );
  assert.equal(parsed.totalNumErrors, 0);
  assert.equal(parsed.totalNumWarnings, 2);

  let captured = null;
  const okFetch = async (url, init) => {
    captured = { url, init };
    return {
      ok: true,
      status: 200,
      text: async () =>
        ')]}\'\n{"totalNumErrors":0,"totalNumWarnings":1,"errors":[],"html":"echo"}',
    };
  };
  const result = await validateWithSchemaOrg({
    validationHtml: "<html></html>",
    fetchImpl: okFetch,
    retries: 0,
  });
  assert.equal(result.ok, true);
  assert.equal(result.totalNumErrors, 0);
  assert.equal(result.totalNumWarnings, 1);
  assert.equal(result.response.html, undefined);
  assert.equal(captured.url, "https://validator.schema.org/validate");
  assert.equal(captured.init.method, "POST");
  assert.equal(captured.init.headers["content-type"], "application/x-www-form-urlencoded");
  assert.equal(captured.init.body, "html=%3Chtml%3E%3C%2Fhtml%3E");

  let calls = 0;
  const flakyFetch = async () => {
    calls += 1;
    if (calls === 1) throw new Error("network down");
    return {
      ok: true,
      status: 200,
      text: async () => ')]}\'\n{"totalNumErrors":0,"totalNumWarnings":0,"errors":[]}',
    };
  };
  const retried = await validateWithSchemaOrg({
    validationHtml: "<html></html>",
    fetchImpl: flakyFetch,
    retries: 1,
    delayMs: 0,
  });
  assert.equal(retried.ok, true);
  assert.equal(calls, 2);
  const failed = await validateWithSchemaOrg({
    validationHtml: "<html></html>",
    fetchImpl: async () => {
      throw new Error("offline");
    },
    retries: 0,
  });
  assert.equal(failed.ok, false);
  assert.match(failed.error, /offline/);
});

function schemaRecord(overrides = {}) {
  return {
    url: "https://bdesign.bignose.xyz/zh/docs/components/button/",
    path: "/zh/docs/components/button/",
    status: 200,
    fetchError: null,
    jsonLdBlockCount: 1,
    jsonLdTypes: ["WebSite", "WebPage", "BreadcrumbList", "ListItem"],
    jsonLdParseErrors: 0,
    jsonLdValidation: "validated",
    jsonLdValidatorErrors: 0,
    jsonLdValidatorError: null,
    jsonLdMissingTypes: [],
    jsonLdMissingFields: [],
    jsonLdVisibilityFailures: [],
    jsonLdUnconsumedFields: [],
    ...overrides,
  };
}

const g5Config = {
  jsonLd: {
    requiredTypeGroups: {
      default: [["WebSite"], ["WebPage", "TechArticle"]],
      docs: [["WebSite"], ["WebPage", "TechArticle"], ["BreadcrumbList"]],
    },
    requiredFields: { WebSite: ["name", "url"] },
    allowedFields: ["name", "url", "description"],
  },
};

test("G5 structured data gate passes only measured clean pages and fails absent blocks", () => {
  const passing = buildG5({
    records: [
      schemaRecord(),
      schemaRecord({
        path: "/",
        url: "https://bdesign.bignose.xyz/",
        jsonLdTypes: ["WebSite", "WebPage"],
      }),
    ],
    config: g5Config,
  });
  assert.equal(passing.result, "pass");

  const empty = buildG5({
    records: [
      schemaRecord({
        jsonLdBlockCount: 0,
        jsonLdTypes: [],
        jsonLdParseErrors: 0,
        jsonLdValidation: "no-blocks",
        jsonLdValidatorErrors: null,
      }),
    ],
    config: g5Config,
  });
  assert.equal(empty.result, "fail");
  assert.equal(
    empty.checks.find((check) => check.name === "json-ld-blocks-present").result,
    "fail",
  );
  assert.equal(
    empty.checks.find((check) => check.name === "json-ld-validator").result,
    "unmeasured",
  );

  const validatorErrors = buildG5({
    records: [schemaRecord({ jsonLdValidatorErrors: 2 })],
    config: g5Config,
  });
  assert.equal(
    validatorErrors.checks.find((check) => check.name === "json-ld-validator").result,
    "fail",
  );

  const invisible = buildG5({
    records: [
      schemaRecord({ jsonLdVisibilityFailures: [{ field: "description", value: "hidden" }] }),
    ],
    config: g5Config,
  });
  assert.equal(
    invisible.checks.find((check) => check.name === "json-ld-visible-values").result,
    "fail",
  );

  const missingType = buildG5({
    records: [schemaRecord({ jsonLdMissingTypes: [["BreadcrumbList"]] })],
    config: g5Config,
  });
  assert.equal(
    missingType.checks.find((check) => check.name === "json-ld-required-types").result,
    "fail",
  );

  const unconsumed = buildG5({
    records: [schemaRecord({ jsonLdUnconsumedFields: ["aggregateRating"] })],
    config: g5Config,
  });
  assert.equal(
    unconsumed.checks.find((check) => check.name === "json-ld-consumed-fields").result,
    "fail",
  );

  const notFound = buildG5({
    records: [
      schemaRecord({
        status: 404,
        jsonLdBlockCount: null,
        jsonLdTypes: null,
        jsonLdParseErrors: null,
        jsonLdValidation: null,
        jsonLdValidatorErrors: null,
      }),
    ],
    config: g5Config,
  });
  assert.equal(notFound.result, "fail");
  assert.equal(
    notFound.checks.find((check) => check.name === "json-ld-blocks-present").result,
    "fail",
  );
  assert.equal(
    notFound.checks.find((check) => check.name === "json-ld-parse").result,
    "unmeasured",
  );
  assert.equal(
    notFound.checks.find((check) => check.name === "json-ld-required-types").result,
    "fail",
  );
});

test("bot challenge detection and manifest validation", () => {
  assert.equal(
    detectChallenge({ status: 200, headers: {}, html: "<title>Just a moment...</title>" })
      .challenge,
    true,
  );
  assert.equal(detectChallenge({ status: 403, headers: {}, html: "Forbidden" }).challenge, true);
  assert.equal(
    detectChallenge({ status: 200, headers: { "cf-mitigated": "challenge" }, html: "" }).challenge,
    true,
  );
  const clean = detectChallenge({
    status: 200,
    headers: { server: "nginx" },
    html: "<h1>Button</h1>",
  });
  assert.equal(clean.challenge, false);
  assert.equal(clean.reasons.length, 0);
  const duplicate = {
    reviewedAt: "2026-12-25",
    nextReviewAt: "2027-03-25",
    reviewIntervalDays: 90,
    citation: [{ name: "A", token: "SameBot", userAgent: "a", source: "https://a" }],
    training: [{ name: "B", token: "samebot", userAgent: "b", source: "https://b" }],
  };
  const validation = validateBotManifest(duplicate);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some((message) => message.includes("duplicate bot token")));
});

function lhr(url, lcp, tbt, cls) {
  return {
    requestedUrl: url,
    audits: {
      "largest-contentful-paint": { numericValue: lcp },
      "total-blocking-time": { numericValue: tbt },
      "cumulative-layout-shift": { numericValue: cls },
    },
  };
}

test("CWV median aggregation requires 5 complete runs and enforces thresholds", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([1, 2, 3, 4]), 2.5);
  assert.equal(median([null, 5]), 5);
  assert.equal(median([]), null);
  const goodUrl = "http://127.0.0.1:4173/a/";
  const slowUrl = "http://127.0.0.1:4173/b/";
  const lhrs = [
    ...[1000, 1200, 1100, 1300, 900].map((v, i) => lhr(goodUrl, v, 120 + i, 0.01 + i * 0.001)),
    ...[3000, 3100, 3200, 3300, 2900].map((v, i) => lhr(slowUrl, v, 100 + i, 0.02)),
  ];
  const summary = summarizeLighthouseRuns(lhrs, [goodUrl, slowUrl], { runsPerUrl: 5 });
  assert.equal(summary.pass, false);
  assert.equal(summary.urls[0].complete, true);
  assert.equal(summary.urls[0].pass, true);
  assert.equal(summary.urls[0].medians.lcpMs, 1100);
  assert.equal(summary.urls[1].pass, false);
  assert.deepEqual(summary.failedUrls, [slowUrl]);

  const incomplete = summarizeLighthouseRuns(lhrs.slice(0, -1), [goodUrl, slowUrl], {
    runsPerUrl: 5,
  });
  assert.deepEqual(incomplete.incompleteUrls, [slowUrl]);

  const tbtEdge = summarizeLighthouseRuns(
    [goodUrl, goodUrl, goodUrl, goodUrl, goodUrl].map((url) => lhr(url, 2400, 200, 0.099)),
    [goodUrl],
    { runsPerUrl: 5 },
  );
  assert.equal(tbtEdge.pass, true);
  const clsEdge = summarizeLighthouseRuns(
    [goodUrl, goodUrl, goodUrl, goodUrl, goodUrl].map((url) => lhr(url, 2400, 100, 0.1)),
    [goodUrl],
    { runsPerUrl: 5 },
  );
  assert.equal(clsEdge.pass, false);
  assert.deepEqual(extractLhrMetrics({}), {
    requestedUrl: null,
    finalDisplayedUrl: null,
    lcpMs: null,
    tbtMs: null,
    cls: null,
  });
});

test("G6 gate reports unmeasured when LHCI fails and fails on slow medians", () => {
  const threshold = { lcpMs: 2500, tbtMs: 200, cls: 0.1 };
  const failedRun = buildG6({
    runResult: {
      ok: false,
      error: "chrome not found",
      logPath: "lhci/collect.log",
      configPath: "lhci/lighthouserc.json",
    },
    thresholds: threshold,
    runsPerUrl: 5,
  });
  assert.equal(failedRun.result, "unmeasured");

  const url = "http://127.0.0.1:4173/";
  const summary = summarizeLighthouseRuns(
    [url, url, url, url, url].map(() => lhr(url, 2600, 100, 0.01)),
    [url],
    { runsPerUrl: 5 },
  );
  const slow = buildG6({
    runResult: { ok: true, summary: { ...summary, lhrCount: 5 } },
    thresholds: threshold,
    runsPerUrl: 5,
  });
  assert.equal(slow.result, "fail");
  assert.equal(slow.checks.find((check) => check.name === "lcp-median").result, "fail");
});

test("G7 gate checks manifest currency, robots tokens and citation fetches", () => {
  const bots = {
    reviewedAt: "2026-12-25",
    nextReviewAt: "2027-03-25",
    reviewIntervalDays: 90,
    citation: [{ name: "OAI-SearchBot", token: "OAI-SearchBot" }],
    training: [{ name: "GPTBot", token: "GPTBot" }],
  };
  const urlSet = { urls: ["/"] };
  const robots = { status: 404, error: null, parsed: null, url: "https://x/robots.txt" };
  const goodFetch = {
    performed: true,
    bots: [
      {
        token: "OAI-SearchBot",
        results: [
          {
            url: "https://x/",
            status: 200,
            redirects: 0,
            rawTextLength: 100,
            challengeDetected: false,
            pass: true,
          },
        ],
      },
    ],
  };
  const good = buildG7({
    bots,
    manifestStatus: { current: true, reasons: [] },
    robots,
    urlSet,
    fetchSummary: goodFetch,
  });
  assert.equal(good.result, "pass");
  const badFetch = buildG7({
    bots,
    manifestStatus: { current: true, reasons: [] },
    robots,
    urlSet,
    fetchSummary: {
      performed: true,
      bots: [
        {
          token: "OAI-SearchBot",
          results: [
            {
              url: "https://x/",
              status: 403,
              redirects: 0,
              rawTextLength: 0,
              challengeDetected: true,
              pass: false,
            },
          ],
        },
      ],
    },
  });
  assert.equal(badFetch.result, "fail");
  const stale = buildG7({
    bots,
    manifestStatus: { current: false, reasons: ["nextReviewAt has passed"] },
    robots,
    urlSet,
    fetchSummary: goodFetch,
  });
  assert.equal(stale.result, "fail");
  const disallowed = buildG7({
    bots,
    manifestStatus: { current: true, reasons: [] },
    robots: {
      status: 200,
      error: null,
      parsed: {
        groups: [{ userAgents: ["oai-searchbot"], rules: [{ type: "disallow", path: "/" }] }],
      },
      url: "https://x/robots.txt",
    },
    urlSet,
    fetchSummary: goodFetch,
  });
  assert.equal(
    disallowed.checks.find((check) => check.name === "robots-allows-citation-tokens").result,
    "fail",
  );
  const requiresRobots = buildG7({
    bots,
    manifestStatus: { current: true, reasons: [] },
    robots,
    urlSet: { urls: ["/"], requireRobotsTxt: true },
    fetchSummary: goodFetch,
  });
  assert.equal(
    requiresRobots.checks.find((check) => check.name === "robots-allows-citation-tokens").result,
    "fail",
  );
});

test("robotsAllowCheck enforces target robots.txt presence only when required", () => {
  const missingRobots = { status: 404, error: null, parsed: null, url: "https://x/robots.txt" };
  const optional = robotsAllowCheck(missingRobots, { urls: ["/"], requireRobotsTxt: false });
  assert.equal(optional.result, "pass");
  const required = robotsAllowCheck(missingRobots, { urls: ["/"], requireRobotsTxt: true });
  assert.equal(required.result, "fail");
});
