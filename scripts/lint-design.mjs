#!/usr/bin/env node
/**
 * Run the official DESIGN.md linter and print a short summary.
 * The CLI only emits JSON, so this wrapper extracts the findings and keeps
 * `pnpm check` readable. It fails on errors, not on warnings.
 */
import { spawnSync } from "node:child_process";

const result = spawnSync("pnpm", ["exec", "design.md", "lint", "DESIGN.md"], {
  encoding: "utf8",
});
const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
const start = output.indexOf("{");

if (start === -1) {
  console.error(output.trim() || "design.md lint produced no output");
  process.exit(result.status ?? 1);
}

let report;
try {
  report = JSON.parse(output.slice(start));
} catch {
  console.error(output.trim());
  process.exit(result.status ?? 1);
}

const errors = report.findings.filter((finding) => finding.severity === "error");
const warnings = report.findings.filter((finding) => finding.severity === "warning");
const rules = [...new Set(warnings.map((warning) => warning.rule))].join(", ");

console.log(
  `DESIGN.md lint: ${errors.length} error(s), ${warnings.length} warning(s)` +
    (warnings.length > 0 ? ` (${rules})` : ""),
);

for (const error of errors) {
  console.error(`  - ${error.path ?? "document"}: ${error.message}`);
}

process.exit(errors.length > 0 ? 1 : 0);
