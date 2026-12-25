import { aggregateGate } from "./report.mjs";
import { expectedHreflangs } from "./urls.mjs";
import { buildNo5xxCheck, capList, evaluateRecords, makeCheck, uniqueBy } from "./check-utils.mjs";

function unknownCheck(name, unknownResults, violations, unmeasured) {
  const result = violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass";
  return makeCheck(
    name,
    result,
    `${violations.length} violation(s), ${unmeasured.length} unmeasured across ${unknownResults.length} unknown path(s)`,
    {
      violationCount: violations.length,
      violations: capList(violations),
      unmeasuredCount: unmeasured.length,
      unmeasured: capList(unmeasured),
    },
  );
}

export function buildG3({
  records,
  unknownResults,
  redirectResults,
  recordsByUrl,
  sitemapEntries,
  extraFetches,
  sitemap,
  statusObservations,
}) {
  const unknownStatusViolations = unknownResults
    .filter((item) => item.status !== null && item.status !== 404)
    .map((item) => ({ path: item.path, status: item.status }));
  const unknownUnmeasured = unknownResults
    .filter((item) => item.status === null)
    .map((item) => ({ path: item.path, reason: item.error ?? "fetch failed" }));
  const notNoindex = unknownResults
    .filter((item) => item.status === 404 && item.noindex !== true)
    .map((item) => ({ path: item.path, reason: "404 page lacks noindex" }));
  const soft404s = unknownResults
    .filter((item) => item.soft404 === true)
    .map((item) => ({ path: item.path, reason: "200 page returned not-found copy" }));

  const redirectViolations = redirectResults
    .filter((item) => !item.unmeasured && !item.pass)
    .map((item) => ({ source: item.source, problems: item.problems }));
  const redirectUnmeasured = redirectResults
    .filter((item) => item.unmeasured)
    .map((item) => ({ source: item.source, reason: item.error ?? "fetch failed" }));

  let sitemapUrlsCheck;
  if (!sitemap.available) {
    sitemapUrlsCheck = makeCheck(
      "sitemap-urls-200",
      "unmeasured",
      "sitemap is unreadable or empty",
    );
  } else {
    const violations = [];
    const unmeasured = [];
    for (const entry of uniqueBy(sitemapEntries, (item) => item.loc)) {
      const record = recordsByUrl.get(entry.loc);
      if (record) {
        if (record.status === null) unmeasured.push({ url: entry.loc, reason: record.fetchError });
        else if (record.status !== 200) violations.push({ url: entry.loc, status: record.status });
        continue;
      }
      const extra = extraFetches.get(entry.loc);
      if (!extra)
        unmeasured.push({ url: entry.loc, reason: "sitemap URL outside set was not fetched" });
      else if (extra.status === null) unmeasured.push({ url: entry.loc, reason: extra.error });
      else if (extra.status !== 200) violations.push({ url: entry.loc, status: extra.status });
    }
    sitemapUrlsCheck = makeCheck(
      "sitemap-urls-200",
      violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass",
      `${violations.length} non-200 sitemap URL(s), ${unmeasured.length} unmeasured`,
      {
        violationCount: violations.length,
        violations: capList(violations),
        unmeasured: capList(unmeasured),
      },
    );
  }

  const checks = [
    unknownCheck("unknown-paths-404", unknownResults, unknownStatusViolations, unknownUnmeasured),
    unknownCheck("unknown-paths-noindex", unknownResults, notNoindex, unknownUnmeasured),
    unknownCheck("unknown-paths-no-soft404", unknownResults, soft404s, unknownUnmeasured),
    makeCheck(
      "redirect-cases",
      redirectViolations.length > 0
        ? "fail"
        : redirectUnmeasured.length > 0
          ? "unmeasured"
          : "pass",
      `${redirectResults.length} case(s); ${redirectViolations.length} failed, ${redirectUnmeasured.length} unmeasured`,
      {
        violationCount: redirectViolations.length,
        violations: capList(redirectViolations),
        unmeasuredCount: redirectUnmeasured.length,
        unmeasured: capList(redirectUnmeasured),
      },
    ),
    buildNo5xxCheck(statusObservations),
    sitemapUrlsCheck,
    evaluateRecords("noindex-leak-indexable", records, (record) =>
      record.noindex === true ? { ok: false, reason: "noindex directive present" } : { ok: true },
    ),
  ];
  return {
    id: "G3",
    name: "Status codes",
    result: aggregateGate(checks),
    checks,
    evidence: ["status-matrix.tsv", "unknown-paths.tsv", "redirects.tsv"],
  };
}

function unreadable(name) {
  return makeCheck(name, "unmeasured", "sitemap is unreadable or empty");
}

function diffCheck(name, readable, items, label) {
  if (!readable) return unreadable(name);
  return makeCheck(name, items.length > 0 ? "fail" : "pass", `${items.length} ${label}`, {
    violationCount: items.length,
    violations: capList(items.map((url) => ({ url }))),
  });
}

function sitemapReadableCheck(sitemapEvidence, sitemapEntries) {
  const files = sitemapEvidence.files;
  const root = files[0] ?? null;
  if (!root || root.status === null) {
    return makeCheck("sitemap-readable", "unmeasured", root?.error ?? "sitemap was not fetched");
  }
  if (files.some((file) => file.status === null)) {
    return makeCheck("sitemap-readable", "unmeasured", "a sitemap file fetch failed");
  }
  const failedFiles = files.filter((file) => file.status !== 200);
  if (failedFiles.length > 0) {
    return makeCheck(
      "sitemap-readable",
      "fail",
      `${failedFiles.length} sitemap file(s) returned non-200`,
      {
        violationCount: failedFiles.length,
        violations: capList(failedFiles.map((file) => ({ url: file.url, status: file.status }))),
      },
    );
  }
  if (!files.some((file) => file.type === "urlset")) {
    return makeCheck("sitemap-readable", "fail", "no urlset sitemap found (index or invalid XML)");
  }
  if (sitemapEntries.length === 0) {
    return makeCheck("sitemap-readable", "fail", "sitemap is empty");
  }
  return makeCheck(
    "sitemap-readable",
    "pass",
    `${files.length} sitemap file(s), ${sitemapEntries.length} URL entry(ies)`,
  );
}

function sitemapEntriesCheck({ readable, sitemapEntries, recordsByUrl, extraFetches }) {
  if (!readable) return unreadable("sitemap-entries-200");
  const violations = [];
  const unmeasured = [];
  for (const entry of uniqueBy(sitemapEntries, (item) => item.loc)) {
    const record = recordsByUrl.get(entry.loc);
    if (record) {
      if (record.status === null) {
        unmeasured.push({ url: entry.loc, reason: record.fetchError });
        continue;
      }
      if (record.status !== 200)
        violations.push({ url: entry.loc, reason: `status ${record.status}` });
      else if (record.redirectChain.length > 0) {
        violations.push({
          url: entry.loc,
          reason: `redirected ${record.redirectChain.length} hop(s)`,
        });
      } else if (record.noindex === true) {
        violations.push({ url: entry.loc, reason: "noindex directive present" });
      }
      continue;
    }
    const extra = extraFetches.get(entry.loc);
    if (!extra) {
      unmeasured.push({ url: entry.loc, reason: "sitemap URL outside set was not fetched" });
    } else if (extra.status === null) {
      unmeasured.push({ url: entry.loc, reason: extra.error });
    } else if (extra.status !== 200) {
      violations.push({ url: entry.loc, reason: `status ${extra.status}` });
    } else if (extra.noindex === true) {
      violations.push({ url: entry.loc, reason: "noindex directive present" });
    }
  }
  return makeCheck(
    "sitemap-entries-200",
    violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass",
    `${violations.length} bad sitemap entry(ies), ${unmeasured.length} unmeasured`,
    {
      violationCount: violations.length,
      violations: capList(violations),
      unmeasuredCount: unmeasured.length,
      unmeasured: capList(unmeasured),
    },
  );
}

function sitemapAlternatesCheck({ readable, sitemapEntries, urlSet, siteOrigin }) {
  if (!readable) return unreadable("sitemap-xhtml-alternates");
  const expectedPaths = new Set(urlSet.urls);
  const violations = [];
  for (const entry of sitemapEntries) {
    if (!entry.loc.startsWith(`${siteOrigin}/`)) continue;
    const path = entry.loc.slice(siteOrigin.length);
    if (!expectedPaths.has(path)) continue;
    const expected = expectedHreflangs(path, urlSet, siteOrigin);
    const expectedKeys = new Set(
      expected.map((item) => `${item.hreflang.toLowerCase()}\u0000${item.href}`),
    );
    const actualKeys = new Set(
      entry.alternates.map(
        (item) => `${String(item.hreflang ?? "").toLowerCase()}\u0000${item.href ?? ""}`,
      ),
    );
    const problems = [];
    for (const key of expectedKeys) {
      if (!actualKeys.has(key)) problems.push(`missing ${key.replace("\u0000", "=")}`);
    }
    for (const key of actualKeys) {
      if (!expectedKeys.has(key)) problems.push(`unexpected ${key.replace("\u0000", "=")}`);
    }
    if (entry.alternates.length !== actualKeys.size) problems.push("duplicate alternate entries");
    if (problems.length > 0) violations.push({ url: entry.loc, problems: problems.slice(0, 4) });
  }
  return makeCheck(
    "sitemap-xhtml-alternates",
    violations.length > 0 ? "fail" : "pass",
    `${violations.length} sitemap URL(s) with missing or wrong xhtml:link alternates`,
    { violationCount: violations.length, violations: capList(violations) },
  );
}

function robotsSitemapDirectiveCheck(robots) {
  if (robots.status === null) {
    return makeCheck(
      "robots-declares-sitemap",
      "unmeasured",
      `robots.txt fetch failed: ${robots.error}`,
    );
  }
  if (!robots.present || !robots.parsed) {
    return makeCheck(
      "robots-declares-sitemap",
      "fail",
      `robots.txt status ${robots.status}; target contract requires robots.txt declaring a Sitemap directive`,
      {
        violationCount: 1,
        violations: [{ url: robots.url, reason: `robots.txt status ${robots.status}` }],
      },
    );
  }
  const directives = robots.parsed.sitemaps ?? [];
  return makeCheck(
    "robots-declares-sitemap",
    directives.length > 0 ? "pass" : "fail",
    directives.length > 0
      ? `${directives.length} Sitemap directive(s) in robots.txt`
      : "robots.txt has no Sitemap directive",
    directives.length > 0
      ? {}
      : {
          violationCount: 1,
          violations: [{ url: robots.url, reason: "missing Sitemap directive" }],
        },
  );
}

function freshnessCheck(freshness) {
  if (!freshness || freshness.fresh === null) {
    return makeCheck(
      "sitemap-freshness",
      "unmeasured",
      freshness?.reason ?? "freshness cannot be measured",
    );
  }
  return makeCheck(
    "sitemap-freshness",
    freshness.fresh ? "pass" : "fail",
    freshness.fresh
      ? `age ${freshness.ageSeconds}s <= limit ${freshness.limitSeconds}s`
      : (freshness.reason ?? `age ${freshness.ageSeconds}s exceeds ${freshness.limitSeconds}s`),
    {
      ageSeconds: freshness.ageSeconds,
      limitSeconds: freshness.limitSeconds,
      ...(freshness.fresh
        ? {}
        : { violationCount: 1, violations: [{ reason: freshness.reason ?? "stale sitemap" }] }),
    },
  );
}

export function buildG4({
  robots,
  sitemapEvidence,
  sitemapEntries,
  sitemapDiff,
  recordsByUrl,
  extraFetches,
  urlSet,
  siteOrigin,
  freshness,
}) {
  const readableCheck = sitemapReadableCheck(sitemapEvidence, sitemapEntries);
  const readable = readableCheck.result === "pass";
  const checks = [
    readableCheck,
    diffCheck(
      "sitemap-no-missing",
      readable,
      sitemapDiff.missing,
      "indexable URL(s) missing from sitemap",
    ),
    diffCheck("sitemap-no-extra", readable, sitemapDiff.extra, "extra sitemap URL(s)"),
    diffCheck(
      "sitemap-no-duplicates",
      readable,
      sitemapDiff.duplicates,
      "duplicate sitemap URL(s)",
    ),
    sitemapEntriesCheck({ readable, sitemapEntries, recordsByUrl, extraFetches }),
  ];
  if (urlSet.requireHreflang) {
    checks.push(sitemapAlternatesCheck({ readable, sitemapEntries, urlSet, siteOrigin }));
  }
  if (urlSet.requireRobotsTxt) {
    checks.push(robotsSitemapDirectiveCheck(robots));
  }
  checks.push(freshnessCheck(freshness));
  return {
    id: "G4",
    name: "Sitemap",
    result: aggregateGate(checks),
    checks,
    evidence: ["sitemap.xml", "sitemap.evidence.json", "sitemap-diff.txt", "robots.evidence.json"],
  };
}
