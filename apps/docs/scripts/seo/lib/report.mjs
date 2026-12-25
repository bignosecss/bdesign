/** Gate aggregation and verdict rules from the SEO empirical gates skill. */

export function aggregateGate(checks) {
  if (!Array.isArray(checks) || checks.length === 0) return "unmeasured";
  if (checks.some((check) => check.result === "fail")) return "fail";
  if (checks.some((check) => check.result === "unmeasured")) return "unmeasured";
  return "pass";
}

/** PASS only when every gate is measured and green; any fail wins over unmeasured. */
export function computeVerdict(gates) {
  if (!Array.isArray(gates) || gates.length === 0) return "UNMEASURED";
  if (gates.some((gate) => gate.result === "fail")) return "FAIL";
  if (gates.some((gate) => gate.result === "unmeasured")) return "UNMEASURED";
  return "PASS";
}

export function exitCodeForVerdict(verdict, { reportOnly = false } = {}) {
  if (reportOnly) return 0;
  return verdict === "PASS" ? 0 : 1;
}

export function formatGateLine(gate) {
  const failed = gate.checks.filter((check) => check.result === "fail").map((check) => check.name);
  const unmeasured = gate.checks
    .filter((check) => check.result === "unmeasured")
    .map((check) => check.name);
  const parts = [];
  if (failed.length > 0) parts.push(`failed: ${failed.join(", ")}`);
  if (unmeasured.length > 0) parts.push(`unmeasured: ${unmeasured.join(", ")}`);
  return `${gate.id} ${gate.name}: ${gate.result}${parts.length > 0 ? ` (${parts.join("; ")})` : ""}`;
}
