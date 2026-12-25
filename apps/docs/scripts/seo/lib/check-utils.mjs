/** Shared helpers for building gate checks with bounded inline evidence. */

const MAX_ITEMS = 20;

export function makeCheck(name, result, detail, extra = {}) {
  return { name, result, detail, ...extra };
}

export function capList(list) {
  return Array.isArray(list) ? list.slice(0, MAX_ITEMS) : [];
}

/**
 * Evaluate a per-record predicate. Records whose fetch failed are unmeasured;
 * evaluators return { ok: true }, { ok: false, reason } or { unmeasured: true }.
 */
export function evaluateRecords(name, records, evaluator) {
  const violations = [];
  const unmeasured = [];
  for (const record of records) {
    if (record.status === null) {
      unmeasured.push({ url: record.url, reason: record.fetchError ?? "fetch failed" });
      continue;
    }
    const outcome = evaluator(record);
    if (outcome && outcome.unmeasured) {
      unmeasured.push({ url: record.url, reason: outcome.reason ?? "unmeasured" });
    } else if (!outcome || outcome.ok === false) {
      violations.push({ url: record.url, ...(outcome?.reason ? { reason: outcome.reason } : {}) });
    }
  }
  const result = violations.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass";
  return makeCheck(
    name,
    result,
    `${violations.length} violation(s), ${unmeasured.length} unmeasured`,
    {
      violationCount: violations.length,
      violations: capList(violations),
      unmeasuredCount: unmeasured.length,
      unmeasured: capList(unmeasured),
    },
  );
}

/** Unique non-empty field values across measured records (title/description). */
export function evaluateUnique(name, records, field) {
  const seen = new Map();
  const unmeasured = [];
  for (const record of records) {
    if (record.status === null) {
      unmeasured.push({ url: record.url, reason: record.fetchError ?? "fetch failed" });
      continue;
    }
    const value = record[field];
    if (typeof value !== "string" || value === "") continue;
    if (!seen.has(value)) seen.set(value, []);
    seen.get(value).push(record.url);
  }
  const duplicates = [];
  for (const [value, urls] of seen) {
    if (urls.length > 1) duplicates.push({ value: value.slice(0, 120), urls });
  }
  const result = duplicates.length > 0 ? "fail" : unmeasured.length > 0 ? "unmeasured" : "pass";
  return makeCheck(
    name,
    result,
    `${duplicates.length} duplicate ${field} value(s), ${unmeasured.length} unmeasured`,
    {
      duplicateCount: duplicates.length,
      duplicates: capList(duplicates),
      unmeasuredCount: unmeasured.length,
      unmeasured: capList(unmeasured),
    },
  );
}

/** Collapse statuses observed across all requests to detect any 5xx response. */
export function buildNo5xxCheck(observations) {
  const observed = observations.filter((item) => Number.isInteger(item.status));
  if (observed.length === 0) {
    return makeCheck("no-5xx", "unmeasured", "no HTTP responses observed");
  }
  const serverErrors = observed.filter((item) => item.status >= 500);
  const result = serverErrors.length > 0 ? "fail" : "pass";
  return makeCheck(
    "no-5xx",
    result,
    `${serverErrors.length} 5xx response(s) across ${observed.length} observed response(s)`,
    {
      violationCount: serverErrors.length,
      violations: capList(serverErrors),
    },
  );
}

/** De-duplicate arbitrary rows by a key while keeping first occurrence order. */
export function uniqueBy(items, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
