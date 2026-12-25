import { aggregateGate } from "./report.mjs";
import { collectDisallowViolations } from "./robots.mjs";
import { expectedHreflangs, expectedLocale } from "./urls.mjs";
import { capList, evaluateRecords, evaluateUnique, makeCheck } from "./check-utils.mjs";

export function robotsAllowCheck(robots, urlSet, name = "robots-allows-indexable") {
  if (robots.status === null) {
    return makeCheck(name, "unmeasured", `robots.txt fetch failed: ${robots.error}`);
  }
  if (robots.status === 200 && !robots.parsed) {
    return makeCheck(name, "fail", "robots.txt returned HTML instead of rules");
  }
  if (robots.status >= 500) {
    return makeCheck(name, "fail", `robots.txt returned ${robots.status}`, {
      violationCount: 1,
      violations: [{ url: robots.url, reason: `status ${robots.status}` }],
    });
  }
  if (!robots.parsed) {
    if (urlSet.requireRobotsTxt) {
      return makeCheck(
        name,
        "fail",
        `robots.txt status ${robots.status}; URL set requires a robots.txt that allows the indexable set`,
        {
          violationCount: 1,
          violations: [{ url: robots.url, reason: `robots.txt status ${robots.status}` }],
        },
      );
    }
    return makeCheck(
      name,
      "pass",
      `robots.txt status ${robots.status}; missing robots.txt is treated as allow-all`,
    );
  }
  const violations = collectDisallowViolations(robots.parsed, urlSet.urls).map((item) => ({
    path: item.path,
    reason: `disallowed for user-agent ${item.userAgents.join(", ")}`,
  }));
  return makeCheck(
    name,
    violations.length > 0 ? "fail" : "pass",
    `${violations.length} indexable path(s) disallowed by robots.txt`,
    { violationCount: violations.length, violations: capList(violations) },
  );
}

export function sitemapSubsetCheck(sitemap) {
  if (sitemap.networkError) {
    return makeCheck("sitemap-subset-of-set", "unmeasured", "sitemap fetch failed");
  }
  if (!sitemap.available) {
    return makeCheck("sitemap-subset-of-set", "unmeasured", "sitemap is unreadable or empty");
  }
  const extra = sitemap.diff.extra;
  return makeCheck(
    "sitemap-subset-of-set",
    extra.length > 0 ? "fail" : "pass",
    `${extra.length} sitemap URL(s) outside the indexable set`,
    { violationCount: extra.length, violations: capList(extra.map((url) => ({ url }))) },
  );
}

export function buildG1({ records, urlSet, urlValidationErrors, robots, sitemap }) {
  const checks = [
    makeCheck(
      "url-set-shape",
      urlValidationErrors.length > 0 ? "fail" : "pass",
      urlValidationErrors.length > 0
        ? urlValidationErrors.join("; ")
        : `${urlSet.urls.length} valid unique trailing-slash paths`,
      urlValidationErrors.length > 0
        ? { violationCount: urlValidationErrors.length, violations: capList(urlValidationErrors) }
        : {},
    ),
    evaluateRecords("member-200", records, (record) => {
      if (record.status !== 200) return { ok: false, reason: `status ${record.status}` };
      if (record.redirectChain.length > 0) {
        return {
          ok: false,
          reason: `redirected ${record.redirectChain.length} hop(s) to ${record.finalUrl}`,
        };
      }
      if (record.finalUrl !== record.url)
        return { ok: false, reason: `finalUrl ${record.finalUrl}` };
      return { ok: true };
    }),
    evaluateRecords("member-noindex", records, (record) =>
      record.noindex === true ? { ok: false, reason: "noindex directive present" } : { ok: true },
    ),
    robotsAllowCheck(robots, urlSet),
    sitemapSubsetCheck(sitemap),
  ];
  return {
    id: "G1",
    name: "Indexable set",
    result: aggregateGate(checks),
    checks,
    evidence: ["set-diff.txt", "robots.evidence.json", "sitemap-diff.txt", "records.jsonl"],
  };
}

function canonicalTargetOutcome(record) {
  if (!record.canonical) return { ok: false, reason: "no canonical URL" };
  if (record.canonicalStatus === null) {
    return { unmeasured: true, reason: record.canonicalFetchError ?? "canonical fetch failed" };
  }
  if (record.canonicalStatus !== 200) {
    return {
      ok: false,
      reason: `canonical target status ${record.canonicalStatus} (${record.canonical})`,
    };
  }
  return { ok: true };
}

function ogImageOutcome(record) {
  if (!record.og?.image) return { ok: false, reason: "missing og:image" };
  if (record.og.imageStatus === null) {
    return { unmeasured: true, reason: record.ogImageError ?? "og:image fetch failed" };
  }
  if (record.og.imageStatus !== 200) {
    return { ok: false, reason: `og:image status ${record.og.imageStatus} (${record.og.image})` };
  }
  return { ok: true };
}

function hreflangOutcome(record, urlSet, siteOrigin) {
  const expected = expectedHreflangs(record.path, urlSet, siteOrigin);
  const actual = Array.isArray(record.hreflangs) ? record.hreflangs : [];
  const actualKeys = actual.map(
    (item) => `${String(item.hreflang ?? "").toLowerCase()}\u0000${item.href ?? ""}`,
  );
  const problems = [];
  for (const exp of expected) {
    const key = `${exp.hreflang.toLowerCase()}\u0000${exp.href}`;
    if (!actualKeys.includes(key)) problems.push(`missing ${exp.hreflang}=${exp.href}`);
  }
  const expectedKeys = new Set(
    expected.map((exp) => `${exp.hreflang.toLowerCase()}\u0000${exp.href}`),
  );
  for (const item of actual) {
    const key = `${String(item.hreflang ?? "").toLowerCase()}\u0000${item.href ?? ""}`;
    if (!expectedKeys.has(key)) problems.push(`unexpected ${item.hreflang}=${item.href ?? "null"}`);
  }
  if (new Set(actualKeys).size !== actualKeys.length) problems.push("duplicate hreflang entries");
  return problems.length === 0
    ? { ok: true }
    : { ok: false, reason: problems.slice(0, 4).join("; ") };
}

function markdownOutcome(record) {
  const entries = Array.isArray(record.markdownAlternates) ? record.markdownAlternates : [];
  if (entries.length === 0) {
    return { ok: false, reason: "missing link rel=alternate type=text/markdown" };
  }
  let hasFail = false;
  let hasUnmeasured = false;
  const reasons = [];
  for (const entry of entries) {
    if (!entry.href) {
      hasFail = true;
      reasons.push("unresolvable markdown href");
      continue;
    }
    if (entry.status === null) {
      hasUnmeasured = true;
      reasons.push(`unmeasured ${entry.href}: ${entry.error ?? "fetch failed"}`);
    } else if (entry.status !== 200) {
      hasFail = true;
      reasons.push(`${entry.status} ${entry.href}`);
    }
  }
  if (hasFail) return { ok: false, reason: reasons.slice(0, 3).join("; ") };
  if (hasUnmeasured) return { unmeasured: true, reason: reasons.slice(0, 3).join("; ") };
  return { ok: true };
}

export function buildG2({ records, urlSet, siteOrigin }) {
  const checks = [
    evaluateRecords("title-present", records, (record) =>
      record.title ? { ok: true } : { ok: false, reason: "missing title" },
    ),
    evaluateUnique("title-unique", records, "title"),
    evaluateRecords("description-present", records, (record) =>
      record.description ? { ok: true } : { ok: false, reason: "missing description" },
    ),
    evaluateUnique("description-unique", records, "description"),
    evaluateRecords("canonical-count-one", records, (record) =>
      record.canonicalCount === 1
        ? { ok: true }
        : { ok: false, reason: `canonicalCount=${record.canonicalCount}` },
    ),
    evaluateRecords("canonical-self", records, (record) =>
      record.canonical === record.url
        ? { ok: true }
        : { ok: false, reason: `canonical=${record.canonical ?? "null"} expected ${record.url}` },
    ),
    evaluateRecords("canonical-target-200", records, canonicalTargetOutcome),
    evaluateRecords("og-title-present", records, (record) =>
      record.og?.title ? { ok: true } : { ok: false, reason: "missing og:title" },
    ),
    evaluateRecords("og-description-present", records, (record) =>
      record.og?.description ? { ok: true } : { ok: false, reason: "missing og:description" },
    ),
    evaluateRecords("og-image-present", records, (record) =>
      record.og?.image ? { ok: true } : { ok: false, reason: "missing og:image" },
    ),
    evaluateRecords("og-image-200", records, ogImageOutcome),
    evaluateRecords("html-lang", records, (record) => {
      const expected = expectedLocale(record.path, urlSet);
      return record.htmlLang === expected
        ? { ok: true }
        : { ok: false, reason: `html lang=${record.htmlLang ?? "null"} expected ${expected}` };
    }),
    evaluateRecords("raw-text-nonempty", records, (record) =>
      typeof record.rawTextLength === "number" && record.rawTextLength > 0
        ? { ok: true }
        : { ok: false, reason: `rawTextLength=${record.rawTextLength}` },
    ),
  ];
  if (urlSet.requireHreflang) {
    checks.push(
      evaluateRecords("hreflang-alternates", records, (record) =>
        hreflangOutcome(record, urlSet, siteOrigin),
      ),
      evaluateRecords("markdown-alternates", records, markdownOutcome),
    );
  }
  return {
    id: "G2",
    name: "Raw head",
    result: aggregateGate(checks),
    checks,
    evidence: ["records.jsonl", "status-matrix.tsv"],
  };
}
