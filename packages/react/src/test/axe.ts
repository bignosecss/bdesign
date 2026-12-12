import axe from "axe-core";
import { expect } from "vitest";

/** Fail on serious/critical axe violations; return the raw result for callers that want more. */
export async function expectNoA11yViolations(container: Element) {
  const results = await axe.run(container);
  const serious = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(serious.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
  return results;
}
