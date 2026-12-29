#!/usr/bin/env node
/**
 * Deterministic agent eval for the flat component API contract (DECISIONS D48).
 *
 * Usage:
 *   node evals/api-shape/run.mjs --self-test
 *   node evals/api-shape/run.mjs --candidate <worktree> --scenario <id> [--no-gates]
 *
 * The grader runs deterministic assertions over a candidate worktree (component
 * export analysis, legacy namespace scan, scenario-specific checks and the
 * candidate's own component check when it is a full workspace checkout). It never
 * calls a model; a foreman or human runs a live agent against a scenario prompt
 * first, then runs this grader on the resulting worktree.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gradeCandidate, listScenarios, SCENARIOS } from "./grader.mjs";

function usage() {
  console.log(`Usage:
  node evals/api-shape/run.mjs --candidate <dir> --scenario <id> [--no-gates]
  node evals/api-shape/run.mjs --self-test

Scenarios: ${listScenarios().join(", ")}
Prompt files: ${listScenarios()
    .map((id) => join("evals/api-shape", SCENARIOS[id].prompt))
    .join(", ")}`);
}

function option(args, name) {
  const index = args.indexOf(name);
  if (index === -1) return undefined;
  return args[index + 1];
}

function writeFixture(root, legacy) {
  const comp = (name) => join(root, "packages/react/src/components", name);
  const mk = (file, content) => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content, "utf8");
  };
  if (legacy) {
    mk(
      join(comp("Dialog"), "Dialog.tsx"),
      `"use client";
function Root() { return null; }
function Trigger() { return null; }
export const Dialog = Object.assign(Root, { Trigger });
export { Root as DialogRoot };
`,
    );
    mk(join(comp("Dialog"), "index.ts"), `export { Dialog, DialogRoot } from "./Dialog";\n`);
    mk(
      join(comp("Dialog"), "Dialog.meta.json"),
      JSON.stringify(
        {
          name: "Dialog",
          parts: { "Dialog.Trigger": "Legacy namespace key." },
          example: "<Dialog><Dialog.Trigger>Open</Dialog.Trigger></Dialog>",
        },
        null,
        2,
      ),
    );
    mk(
      join(comp("Tooltip"), "Tooltip.tsx"),
      `"use client";
function Root() { return null; }
function Trigger() { return null; }
function Content() { return null; }
export const Tooltip = Object.assign(Root, { Trigger, Content });
export { Root as TooltipRoot };
`,
    );
    mk(
      join(comp("Tooltip"), "Tooltip.meta.json"),
      JSON.stringify({ name: "Tooltip", parts: { "Tooltip.Trigger": "Legacy." } }, null, 2),
    );
    mk(
      join(comp("Tooltip"), "Tooltip.demo.tsx"),
      `export const Basic = () => <Tooltip.Trigger />;\n`,
    );
    mk(join(comp("Tooltip"), "Tooltip.demo.en.tsx"), `export const Basic = () => null;\n`);
    mk(join(comp("Tooltip"), "Tooltip.test.tsx"), `export {};\n`);
    mk(join(comp("Tooltip"), "index.ts"), `export { Tooltip, TooltipRoot } from "./Tooltip";\n`);
    mk(
      join(root, "examples/dialog-usage.tsx"),
      `import { Dialog } from "@pterosaurscannotfly/bdesign-react";
export function DialogUsage() {
  return <Dialog.Trigger>Open</Dialog.Trigger>;
}
`,
    );
  } else {
    mk(
      join(comp("Dialog"), "Dialog.tsx"),
      `"use client";
import type { ReactNode } from "react";
export type DialogProps = { children?: ReactNode };
export type DialogTriggerProps = { children?: ReactNode };
export type DialogContentProps = { children?: ReactNode };
export type DialogTitleProps = { children?: ReactNode };
export type DialogDescriptionProps = { children?: ReactNode };
export type DialogCloseProps = { children?: ReactNode };
export function Dialog({ children }: DialogProps) { return <div>{children}</div>; }
export function DialogTrigger({ children }: DialogTriggerProps) { return <button type="button">{children}</button>; }
export function DialogContent({ children }: DialogContentProps) { return <div>{children}</div>; }
export function DialogTitle({ children }: DialogTitleProps) { return <h2>{children}</h2>; }
export function DialogDescription({ children }: DialogDescriptionProps) { return <p>{children}</p>; }
export function DialogClose({ children }: DialogCloseProps) { return <button type="button">{children}</button>; }
`,
    );
    mk(
      join(comp("Dialog"), "index.ts"),
      `export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  type DialogProps,
  type DialogTriggerProps,
  type DialogContentProps,
  type DialogTitleProps,
  type DialogDescriptionProps,
  type DialogCloseProps,
} from "./Dialog";
`,
    );
    mk(
      join(comp("Dialog"), "Dialog.meta.json"),
      JSON.stringify(
        {
          name: "Dialog",
          parts: {
            DialogTrigger: "Opens the dialog.",
            DialogContent: "Dialog content.",
            DialogTitle: "Dialog title.",
            DialogDescription: "Dialog description.",
            DialogClose: "Closes the dialog.",
          },
          example: "<Dialog><DialogTrigger>Open</DialogTrigger></Dialog>",
        },
        null,
        2,
      ),
    );
    mk(join(comp("Dialog"), "Dialog.demo.tsx"), `export const Basic = () => null;\n`);
    mk(join(comp("Dialog"), "Dialog.demo.en.tsx"), `export const Basic = () => null;\n`);
    mk(join(comp("Dialog"), "Dialog.test.tsx"), `export {};\n`);

    mk(
      join(comp("Tooltip"), "Tooltip.tsx"),
      `"use client";
import type { ReactNode } from "react";
export type TooltipProps = { children?: ReactNode };
export type TooltipTriggerProps = { children?: ReactNode };
export type TooltipContentProps = { children?: ReactNode };
export function Tooltip({ children }: TooltipProps) { return <div>{children}</div>; }
export function TooltipTrigger({ children }: TooltipTriggerProps) { return <button type="button">{children}</button>; }
export function TooltipContent({ children }: TooltipContentProps) { return <div>{children}</div>; }
`,
    );
    mk(
      join(comp("Tooltip"), "index.ts"),
      `export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  type TooltipProps,
  type TooltipTriggerProps,
  type TooltipContentProps,
} from "./Tooltip";
`,
    );
    mk(
      join(comp("Tooltip"), "Tooltip.meta.json"),
      JSON.stringify(
        {
          name: "Tooltip",
          parts: { TooltipTrigger: "Shows the tooltip.", TooltipContent: "Tooltip content." },
          example: "<Tooltip><TooltipTrigger>Help</TooltipTrigger></Tooltip>",
        },
        null,
        2,
      ),
    );
    mk(join(comp("Tooltip"), "Tooltip.demo.tsx"), `export const Basic = () => null;\n`);
    mk(join(comp("Tooltip"), "Tooltip.demo.en.tsx"), `export const Basic = () => null;\n`);
    mk(join(comp("Tooltip"), "Tooltip.test.tsx"), `export {};\n`);
    mk(
      join(root, "examples/dialog-usage.tsx"),
      `import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@pterosaurscannotfly/bdesign-react";

export function DialogUsage() {
  return (
    <Dialog>
      <DialogTrigger>Open settings</DialogTrigger>
      <DialogContent>
        <DialogTitle>Settings</DialogTitle>
        <DialogDescription>Update workspace settings.</DialogDescription>
        <DialogClose>Close</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
`,
    );
  }
  mk(
    join(root, "packages/react/src/index.ts"),
    `export * from "./components/Dialog";\nexport * from "./components/Tooltip";\n`,
  );
}

function runSelfTest() {
  const temp = mkdtempSync(join(tmpdir(), "bdesign-api-shape-eval-"));
  let failures = 0;
  const evidence = [];
  try {
    for (const legacy of [false, true]) {
      const root = join(temp, legacy ? "legacy-candidate" : "flat-candidate");
      writeFixture(root, legacy);
      for (const scenarioId of listScenarios()) {
        const result = gradeCandidate({ candidateDir: root, scenarioId, runGates: false });
        const expectPass = !legacy;
        const ok = result.passed === expectPass;
        evidence.push({
          fixture: legacy ? "legacy-candidate" : "flat-candidate",
          scenario: scenarioId,
          expected: expectPass ? "pass" : "fail",
          actual: result.passed ? "pass" : "fail",
          checks: result.checks.map((check) => ({
            name: check.name,
            passed: check.passed,
            detail: check.detail.slice(0, 500),
          })),
        });
        if (!ok) failures += 1;
      }
    }
    if (failures > 0) {
      console.error("api-shape eval self-test failed:");
      console.error(JSON.stringify(evidence, null, 2));
      return 1;
    }
    console.log("api-shape eval self-test passed:");
    for (const item of evidence) {
      console.log(
        `  ${item.fixture} / ${item.scenario}: expected ${item.expected}, got ${item.actual}`,
      );
      const failedChecks = item.checks.filter((check) => !check.passed).map((check) => check.name);
      if (failedChecks.length > 0) console.log(`    failed checks: ${failedChecks.join(", ")}`);
    }
    console.log(
      "  negative control: legacy namespace candidate failed both scenarios, proving the grader catches legacy API usage.",
    );
    return 0;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    usage();
    return args.length === 0 ? 2 : 0;
  }
  if (args.includes("--self-test")) return runSelfTest();
  const candidate = option(args, "--candidate");
  const scenarioId = option(args, "--scenario");
  if (!candidate || !scenarioId) {
    console.error("eval:api-shape: --candidate and --scenario are required");
    usage();
    return 2;
  }
  const result = gradeCandidate({
    candidateDir: resolve(candidate),
    scenarioId,
    runGates: !args.includes("--no-gates"),
  });
  console.log(
    `api-shape eval ${result.passed ? "PASS" : "FAIL"}: ${scenarioId} @ ${result.candidateDir}`,
  );
  for (const check of result.checks) {
    console.log(`  [${check.passed ? "pass" : "FAIL"}] ${check.name}`);
    if (check.detail) {
      for (const line of check.detail.split("\n")) console.log(`    ${line}`);
    }
  }
  console.log(JSON.stringify(result, null, 2));
  return result.passed ? 0 : 1;
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(`eval:api-shape: ${error.message}`);
    process.exitCode = 1;
  }
}
