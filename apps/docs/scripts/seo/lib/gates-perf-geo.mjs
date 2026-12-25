import { aggregateGate } from "./report.mjs";
import { findTokenDisallowedPaths } from "./robots.mjs";
import { capList, makeCheck } from "./check-utils.mjs";

export function buildG6Skipped(reason) {
  return {
    id: "G6",
    name: "CWV",
    result: "unmeasured",
    checks: [makeCheck("lab-cwv", "unmeasured", reason)],
    evidence: ["summary.json"],
  };
}

function thresholdCheck(name, urls, metricKey, limit, mode) {
  const violations = [];
  const unmeasured = [];
  for (const url of urls) {
    const value = url.medians?.[metricKey];
    if (!url.complete || value === null || value === undefined) {
      unmeasured.push({
        url: url.url,
        reason: url.complete ? "metric missing" : `runs=${url.runs}`,
      });
      continue;
    }
    const passed = mode === "lt" ? value < limit : value <= limit;
    if (!passed) violations.push({ url: url.url, median: value, limit });
  }
  const result = violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass";
  return makeCheck(
    name,
    result,
    `${violations.length} URL(s) over ${mode === "lt" ? "<" : "<="} ${limit}, ${unmeasured.length} unmeasured`,
    {
      violationCount: violations.length,
      violations: capList(violations),
      unmeasuredCount: unmeasured.length,
      unmeasured: capList(unmeasured),
    },
  );
}

export function buildG6({ runResult, thresholds, runsPerUrl }) {
  if (!runResult?.ok) {
    const reason = `lhci collect failed: ${runResult?.error ?? "unknown error"}`;
    return {
      id: "G6",
      name: "CWV",
      result: "unmeasured",
      checks: [
        makeCheck("lhci-collect", "unmeasured", reason, {
          error: runResult?.error ?? "unknown error",
          log: runResult?.logPath ?? null,
          config: runResult?.configPath ?? null,
        }),
        thresholdCheck("lcp-median", [], "lcpMs", thresholds.lcpMs, "lt"),
        thresholdCheck("tbt-median", [], "tbtMs", thresholds.tbtMs, "le"),
        thresholdCheck("cls-median", [], "cls", thresholds.cls, "lt"),
      ],
      evidence: ["lhci/collect.log", "lhci/lighthouserc.json"],
    };
  }
  const summary = runResult.summary;
  const incomplete = summary.incompleteUrls;
  const checks = [
    makeCheck(
      "lhci-collect",
      "pass",
      `${summary.lhrCount} LHR(s) for ${summary.urls.length} URL(s), ${runsPerUrl} run(s) each`,
    ),
    makeCheck(
      "lhci-runs-complete",
      incomplete.length > 0 ? "unmeasured" : "pass",
      incomplete.length > 0
        ? `${incomplete.length} URL(s) without ${runsPerUrl} complete runs`
        : `all ${summary.urls.length} URL(s) have ${runsPerUrl} runs`,
      incomplete.length > 0 ? { unmeasured: capList(incomplete.map((url) => ({ url }))) } : {},
    ),
    thresholdCheck("lcp-median", summary.urls, "lcpMs", thresholds.lcpMs, "lt"),
    thresholdCheck("tbt-median", summary.urls, "tbtMs", thresholds.tbtMs, "le"),
    thresholdCheck("cls-median", summary.urls, "cls", thresholds.cls, "lt"),
  ];
  return {
    id: "G6",
    name: "CWV",
    result: aggregateGate(checks),
    checks,
    evidence: ["lhci/summary.json", "lhci/lhr/", "lhci/lighthouserc.json"],
  };
}

export function buildG7Skipped(reason) {
  return {
    id: "G7",
    name: "GEO",
    result: "unmeasured",
    checks: [makeCheck("gate-prerequisite", "unmeasured", reason)],
    evidence: ["summary.json"],
  };
}

function citationRobotsCheck(robots, bots, urlSet) {
  if (robots.status === null) {
    return makeCheck(
      "robots-allows-citation-tokens",
      "unmeasured",
      `robots.txt fetch failed: ${robots.error}`,
    );
  }
  if (robots.status === 200 && !robots.parsed) {
    return makeCheck("robots-allows-citation-tokens", "fail", "robots.txt returned HTML");
  }
  if (!robots.parsed) {
    if (urlSet.requireRobotsTxt) {
      return makeCheck(
        "robots-allows-citation-tokens",
        "fail",
        `robots.txt status ${robots.status}; URL set requires robots.txt for citation tokens`,
        {
          violationCount: 1,
          violations: [{ url: robots.url, reason: `robots.txt status ${robots.status}` }],
        },
      );
    }
    return makeCheck(
      "robots-allows-citation-tokens",
      "pass",
      `robots.txt status ${robots.status}; missing robots.txt is treated as allow-all`,
    );
  }
  const violations = [];
  for (const bot of bots.citation) {
    const disallowed = findTokenDisallowedPaths(robots.parsed, bot.token, urlSet.urls);
    if (disallowed.length > 0) {
      violations.push({
        token: bot.token,
        count: disallowed.length,
        paths: disallowed.slice(0, 10),
      });
    }
  }
  return makeCheck(
    "robots-allows-citation-tokens",
    violations.length > 0 ? "fail" : "pass",
    `${violations.length} citation token(s) disallowed by robots.txt`,
    { violationCount: violations.length, violations: capList(violations) },
  );
}

export function buildG7({ bots, manifestStatus, robots, urlSet, fetchSummary }) {
  const checks = [
    makeCheck(
      "bot-manifest-shape",
      "pass",
      `${bots.citation.length} citation + ${bots.training.length} training bot(s); reviewedAt ${bots.reviewedAt}`,
    ),
    makeCheck(
      "bot-manifest-current",
      manifestStatus.current ? "pass" : "fail",
      manifestStatus.current
        ? `next review ${bots.nextReviewAt} (interval ${bots.reviewIntervalDays} days)`
        : manifestStatus.reasons.join("; "),
      manifestStatus.current
        ? {}
        : { violationCount: manifestStatus.reasons.length, violations: manifestStatus.reasons },
    ),
    citationRobotsCheck(robots, bots, urlSet),
  ];

  if (!fetchSummary || !fetchSummary.performed) {
    checks.push(
      makeCheck(
        "citation-bot-fetch",
        "unmeasured",
        fetchSummary?.reason ?? "citation bot fetch was not run",
      ),
    );
  } else {
    const violations = [];
    const unmeasured = [];
    for (const bot of fetchSummary.bots) {
      for (const result of bot.results) {
        if (result.unmeasured) {
          unmeasured.push({
            token: bot.token,
            url: result.url,
            reason: result.error ?? "fetch failed",
          });
        } else if (!result.pass) {
          violations.push({
            token: bot.token,
            url: result.url,
            status: result.status,
            redirects: result.redirects,
            rawTextLength: result.rawTextLength,
            challenge: result.challengeDetected,
          });
        }
      }
    }
    const total = fetchSummary.bots.reduce((sum, bot) => sum + bot.results.length, 0);
    checks.push(
      makeCheck(
        "citation-bot-fetch",
        violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass",
        `${total} fetch(es) across ${fetchSummary.bots.length} citation bot(s); ${violations.length} failed, ${unmeasured.length} unmeasured`,
        {
          violationCount: violations.length,
          violations: capList(violations),
          unmeasuredCount: unmeasured.length,
          unmeasured: capList(unmeasured),
        },
      ),
    );
  }

  return {
    id: "G7",
    name: "GEO",
    result: aggregateGate(checks),
    checks,
    evidence: ["bots/summary.json", "robots.evidence.json", "run.json"],
  };
}
