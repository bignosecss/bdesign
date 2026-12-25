import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const PINNED_LHCI_VERSION = "0.18.0";
export const DEFAULT_CWV_THRESHOLDS = { lcpMs: 2500, tbtMs: 200, cls: 0.1 };
export const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));

export function median(values) {
  const numbers = values.filter((value) => typeof value === "number" && Number.isFinite(value));
  if (numbers.length === 0) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

export function extractLhrMetrics(lhr) {
  const audits = lhr?.audits ?? {};
  const metric = (key) => {
    const value = audits[key]?.numericValue;
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  };
  return {
    requestedUrl: lhr?.requestedUrl ?? lhr?.finalDisplayedUrl ?? lhr?.finalUrl ?? null,
    finalDisplayedUrl: lhr?.finalDisplayedUrl ?? null,
    lcpMs: metric("largest-contentful-paint"),
    tbtMs: metric("total-blocking-time"),
    cls: metric("cumulative-layout-shift"),
  };
}

function checkThresholds(metrics, thresholds) {
  const { lcpMs, tbtMs, cls } = metrics;
  return {
    lcp: lcpMs !== null && lcpMs < thresholds.lcpMs,
    tbt: tbtMs !== null && tbtMs <= thresholds.tbtMs,
    cls: cls !== null && cls < thresholds.cls,
  };
}

/**
 * Aggregate Lighthouse JSON reports into per-URL medians and threshold checks.
 * Incomplete runs are unmeasured, never pass.
 */
export function summarizeLighthouseRuns(
  lhrs,
  urlEntries,
  { thresholds = DEFAULT_CWV_THRESHOLDS, runsPerUrl = 5 } = {},
) {
  const entries = urlEntries.map((entry) =>
    typeof entry === "string" ? { url: entry, fetchUrl: entry } : entry,
  );
  const metrics = lhrs.map((lhr) => extractLhrMetrics(lhr));
  const urls = entries.map((entry) => {
    const matching = metrics.filter(
      (item) => item.requestedUrl === entry.fetchUrl || item.finalDisplayedUrl === entry.fetchUrl,
    );
    const values = {
      lcpMs: matching.map((item) => item.lcpMs),
      tbtMs: matching.map((item) => item.tbtMs),
      cls: matching.map((item) => item.cls),
    };
    const medians = {
      lcpMs: median(values.lcpMs),
      tbtMs: median(values.tbtMs),
      cls: median(values.cls),
    };
    const missingMetrics = Object.entries(medians)
      .filter(([, value]) => value === null)
      .map(([key]) => key);
    const complete = matching.length === runsPerUrl && missingMetrics.length === 0;
    const checks = checkThresholds(medians, thresholds);
    return {
      url: entry.url,
      fetchUrl: entry.fetchUrl,
      runs: matching.length,
      complete,
      missingMetrics,
      medians,
      values,
      checks,
      pass: complete && checks.lcp && checks.tbt && checks.cls,
    };
  });
  const incompleteUrls = urls.filter((entry) => !entry.complete).map((entry) => entry.url);
  const failedUrls = urls
    .filter((entry) => entry.complete && !entry.pass)
    .map((entry) => entry.url);
  return {
    thresholds,
    runsPerUrl,
    urls,
    incompleteUrls,
    failedUrls,
    pass: urls.length > 0 && incompleteUrls.length === 0 && failedUrls.length === 0,
  };
}

/** Choose a local @lhci/cli if installed, otherwise the pinned npx invocation. */
export function lhciPlan(repoRoot = REPO_ROOT) {
  const candidates = [
    join(repoRoot, "node_modules", ".bin", "lhci"),
    join(repoRoot, "apps", "docs", "node_modules", ".bin", "lhci"),
  ];
  for (const bin of candidates) {
    if (!existsSync(bin)) continue;
    let version = "local";
    try {
      const pkg = JSON.parse(
        readFileSync(join(repoRoot, "node_modules", "@lhci", "cli", "package.json"), "utf8"),
      );
      if (typeof pkg.version === "string") version = pkg.version;
    } catch {
      // Local binary without readable package metadata still works; version stays "local".
    }
    return { command: bin, argsPrefix: [], version, source: "local" };
  }
  return {
    command: "npx",
    argsPrefix: ["--yes", `@lhci/cli@${PINNED_LHCI_VERSION}`],
    version: PINNED_LHCI_VERSION,
    source: "npx-pinned",
  };
}

function lhciEnv() {
  const env = { ...process.env };
  if (!env.CHROME_PATH && existsSync("/usr/bin/google-chrome")) {
    env.CHROME_PATH = "/usr/bin/google-chrome";
  }
  const noProxy = ["127.0.0.1", "localhost", "::1"];
  const existing = env.NO_PROXY ?? env.no_proxy ?? "";
  for (const host of existing
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)) {
    if (!noProxy.includes(host)) noProxy.push(host);
  }
  env.NO_PROXY = noProxy.join(",");
  env.no_proxy = env.NO_PROXY;
  return env;
}

/**
 * Run Lighthouse (LHCI collect) on the given fetchable URLs and save raw reports.
 * Returns { ok, summary?, error?, logPath, configPath, plan }.
 */
export async function runLabCwv({
  urlEntries,
  outDir,
  runsPerUrl = 5,
  formFactor = "mobile",
  thresholds = DEFAULT_CWV_THRESHOLDS,
  log = () => {},
}) {
  const plan = lhciPlan();
  const lhciDir = join(outDir, "lhci");
  const workDir = join(lhciDir, "work");
  await mkdir(workDir, { recursive: true });
  const configPath = join(lhciDir, "lighthouserc.json");
  const config = {
    ci: {
      collect: {
        url: urlEntries.map((entry) => entry.fetchUrl),
        numberOfRuns: runsPerUrl,
        settings: { formFactor, onlyCategories: ["performance"] },
      },
    },
  };
  await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);
  const args = [...plan.argsPrefix, "collect", "--config", configPath];
  log(
    `G6 lab CWV: ${plan.command} ${args.join(" ")} (${urlEntries.length} URLs x ${runsPerUrl} runs)`,
  );
  let logText = "";
  let status = 0;
  try {
    const result = await execFileAsync(plan.command, args, {
      cwd: workDir,
      env: lhciEnv(),
      timeout: 30 * 60 * 1000,
      maxBuffer: 64 * 1024 * 1024,
    });
    logText = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  } catch (error) {
    status = typeof error.code === "number" ? error.code : 1;
    logText = `${error.stdout ?? ""}${error.stderr ?? ""}${error.message ?? ""}`;
  }
  const logPath = join(lhciDir, "collect.log");
  await writeFile(logPath, logText);
  if (status !== 0) {
    return {
      ok: false,
      error: `lhci collect exited with status ${status}`,
      logPath,
      configPath,
      plan,
    };
  }
  const resultsDir = join(workDir, ".lighthouseci");
  let names = [];
  try {
    names = (await readdir(resultsDir)).filter((name) => /^lhr-.*\.json$/.test(name)).sort();
  } catch {
    names = [];
  }
  if (names.length === 0) {
    return { ok: false, error: "lhci collect produced no LHR files", logPath, configPath, plan };
  }
  const lhrDir = join(lhciDir, "lhr");
  await mkdir(lhrDir, { recursive: true });
  const lhrs = [];
  for (const name of names) {
    const source = join(resultsDir, name);
    const destination = join(lhrDir, name);
    await copyFile(source, destination);
    lhrs.push(JSON.parse(await readFile(source, "utf8")));
  }
  await rm(workDir, { recursive: true, force: true });
  const summary = summarizeLighthouseRuns(lhrs, urlEntries, { thresholds, runsPerUrl });
  summary.tool = `@lhci/cli@${plan.version}`;
  summary.formFactor = formFactor;
  summary.onlyCategories = ["performance"];
  summary.lhrCount = lhrs.length;
  await writeFile(join(lhciDir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
  return { ok: true, summary, logPath, configPath, plan };
}
