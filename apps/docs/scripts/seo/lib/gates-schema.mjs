import { aggregateGate } from "./report.mjs";
import { evaluateRecords } from "./check-utils.mjs";

function hasBlocks(record) {
  return Number(record.jsonLdBlockCount) > 0;
}

function pageProblem(record) {
  return record.status === 200 ? null : `page status ${record.status}`;
}

function validatorOutcome(record) {
  const pageIssue = pageProblem(record);
  if (pageIssue) return { unmeasured: true, reason: pageIssue };
  if (!hasBlocks(record)) {
    return { unmeasured: true, reason: "no JSON-LD blocks to validate" };
  }
  if (record.jsonLdValidation === "parse-error") {
    return { ok: false, reason: "all JSON-LD blocks failed JSON.parse" };
  }
  if (record.jsonLdValidation === "validated") {
    if (record.jsonLdValidatorErrors === 0) return { ok: true };
    return {
      ok: false,
      reason: `validator totalNumErrors=${record.jsonLdValidatorErrors}`,
    };
  }
  return {
    unmeasured: true,
    reason: record.jsonLdValidatorError ?? "schema validator did not run",
  };
}

export function buildG5({ records, config }) {
  const jsonLdConfig = config.jsonLd ?? {};
  const checks = [
    evaluateRecords("json-ld-blocks-present", records, (record) => {
      const pageIssue = pageProblem(record);
      if (pageIssue) return { ok: false, reason: pageIssue };
      return hasBlocks(record)
        ? { ok: true }
        : { ok: false, reason: "no application/ld+json block" };
    }),
    evaluateRecords("json-ld-parse", records, (record) => {
      const pageIssue = pageProblem(record);
      if (pageIssue) return { unmeasured: true, reason: pageIssue };
      if (!hasBlocks(record)) {
        return { unmeasured: true, reason: "no JSON-LD blocks to parse" };
      }
      return record.jsonLdParseErrors === 0
        ? { ok: true }
        : { ok: false, reason: `${record.jsonLdParseErrors} JSON.parse error(s)` };
    }),
    evaluateRecords("json-ld-validator", records, validatorOutcome),
  ];

  if (jsonLdConfig.requiredTypeGroups) {
    checks.push(
      evaluateRecords("json-ld-required-types", records, (record) => {
        const pageIssue = pageProblem(record);
        if (pageIssue) return { ok: false, reason: pageIssue };
        if (!hasBlocks(record)) return { ok: false, reason: "no JSON-LD blocks" };
        const missing = Array.isArray(record.jsonLdMissingTypes) ? record.jsonLdMissingTypes : [];
        return missing.length === 0
          ? { ok: true }
          : {
              ok: false,
              reason: `missing type group(s): ${missing.map((group) => group.join("|")).join(", ")}`,
            };
      }),
    );
  }

  if (jsonLdConfig.requiredFields) {
    checks.push(
      evaluateRecords("json-ld-required-fields", records, (record) => {
        const pageIssue = pageProblem(record);
        if (pageIssue) return { ok: false, reason: pageIssue };
        if (!hasBlocks(record)) return { ok: false, reason: "no JSON-LD blocks" };
        const missing = Array.isArray(record.jsonLdMissingFields) ? record.jsonLdMissingFields : [];
        return missing.length === 0
          ? { ok: true }
          : { ok: false, reason: JSON.stringify(missing.slice(0, 4)) };
      }),
    );
  }

  checks.push(
    evaluateRecords("json-ld-visible-values", records, (record) => {
      const pageIssue = pageProblem(record);
      if (pageIssue) return { unmeasured: true, reason: pageIssue };
      if (!hasBlocks(record)) {
        return { unmeasured: true, reason: "no JSON-LD values to check" };
      }
      const failures = Array.isArray(record.jsonLdVisibilityFailures)
        ? record.jsonLdVisibilityFailures
        : [];
      return failures.length === 0
        ? { ok: true }
        : {
            ok: false,
            reason: failures
              .slice(0, 3)
              .map(
                (item) => `${item.field} not visible: ${JSON.stringify(item.value).slice(0, 80)}`,
              )
              .join("; "),
          };
    }),
  );

  if (Array.isArray(jsonLdConfig.allowedFields) && jsonLdConfig.allowedFields.length > 0) {
    checks.push(
      evaluateRecords("json-ld-consumed-fields", records, (record) => {
        const pageIssue = pageProblem(record);
        if (pageIssue) return { unmeasured: true, reason: pageIssue };
        if (!hasBlocks(record)) {
          return { unmeasured: true, reason: "no JSON-LD fields to inspect" };
        }
        const extras = Array.isArray(record.jsonLdUnconsumedFields)
          ? record.jsonLdUnconsumedFields
          : [];
        return extras.length === 0
          ? { ok: true }
          : { ok: false, reason: `fields without allowlisted consumer: ${extras.join(", ")}` };
      }),
    );
  }

  return {
    id: "G5",
    name: "Structured data",
    result: aggregateGate(checks),
    checks,
    evidence: ["json-ld/summary.json", "records.jsonl"],
  };
}
