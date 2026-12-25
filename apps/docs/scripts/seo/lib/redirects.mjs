/** Pure validation of expected alias redirects for G3. */

export const PERMANENT_REDIRECT_STATUSES = new Set([301, 308]);

/** Compare URLs ignoring fragments (fragments never reach the server). */
export function comparableUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Validate one alias expectation: permanent first hop (301/308), at most one
 * hop, target equal to the declared canonical URL, and a 200 target.
 */
export function validateRedirectCase({ expectedTargetUrl, chain, finalUrl, finalStatus }) {
  const problems = [];
  const expected = comparableUrl(expectedTargetUrl);
  const hops = Array.isArray(chain) ? chain : [];

  if (!expected) problems.push(`invalid-expected-target (${expectedTargetUrl})`);
  if (hops.length === 0) {
    problems.push(`no-redirect (status ${finalStatus ?? "unmeasured"})`);
  } else {
    const first = hops[0];
    if (!PERMANENT_REDIRECT_STATUSES.has(first.status)) {
      problems.push(`first-hop-status-${first.status} (needs 301 or 308)`);
    }
    if (hops.length > 1) {
      problems.push(`chain-too-long (${hops.length} hops; max 1)`);
    }
    const location = first.location ? comparableUrl(first.location) : null;
    if (!location) {
      problems.push("missing-location");
    } else if (expected && location !== expected) {
      problems.push(`location-mismatch (expected ${expected}, got ${location})`);
    }
  }

  for (const hop of hops) {
    if (Number.isInteger(hop.status) && hop.status >= 500) {
      problems.push(`server-error-${hop.status} (${hop.url})`);
    }
  }

  const finalComparable = finalUrl ? comparableUrl(finalUrl) : null;
  if (finalComparable && expected && finalComparable !== expected) {
    problems.push(`final-url-mismatch (expected ${expected}, got ${finalComparable})`);
  }
  if (finalStatus !== 200) {
    problems.push(`target-status-${finalStatus ?? "unmeasured"} (needs 200)`);
  }

  return { pass: problems.length === 0, problems };
}

export function validateRedirectFixture(data, targetPaths) {
  const errors = [];
  if (!data || typeof data !== "object")
    return { valid: false, errors: ["redirects fixture must be an object"] };
  if (!Array.isArray(data.cases) || data.cases.length === 0) {
    return { valid: false, errors: ["redirects fixture needs a non-empty cases array"] };
  }
  const sources = new Set();
  const targetSet = new Set(targetPaths ?? []);
  for (const item of data.cases) {
    if (!item || typeof item !== "object") {
      errors.push("redirect case must be an object");
      continue;
    }
    if (typeof item.source !== "string" || !item.source.startsWith("/")) {
      errors.push(`redirect source must be a path starting with /: ${JSON.stringify(item.source)}`);
    }
    if (
      typeof item.target !== "string" ||
      !item.target.startsWith("/") ||
      !item.target.endsWith("/")
    ) {
      errors.push(`redirect target must be a trailing-slash path: ${JSON.stringify(item.target)}`);
    }
    if (sources.has(item.source)) errors.push(`duplicate redirect source: ${item.source}`);
    sources.add(item.source);
    if (targetSet.size > 0 && !targetSet.has(item.target)) {
      errors.push(`redirect target not in target URL set: ${item.target}`);
    }
  }
  return { valid: errors.length === 0, errors };
}
