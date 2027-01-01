#!/usr/bin/env node
/**
 * Growth Pulse — periodic baseline report for bdesign distribution.
 *
 * One command collects the signals that matter for an open-source component library and writes
 * a deterministic markdown report (no LLM call, no mutable external state):
 *   - npm downloads for the published workspace packages (last 7 days vs prior 7 days)
 *   - GitHub repository snapshot (stars, forks, open issues, latest release)
 *   - live site endpoints (registry catalog, llms.txt, llms-full.txt, design.md, sitemap, robots)
 *   - docs-host nginx access logs over SSH: requests by user-agent class, agent-facing endpoint
 *     fetches (`/r/*.json`, `*.md`, `llms*.txt`), AI and search crawlers, browser page views and
 *     referrers, excluding self IPs listed in GROWTH_IGNORE_IPS
 *
 * Usage: pnpm growth:pulse [--days N] [--out FILE] [--stdout] [--no-logs] [--ignore-ip IP]...
 * Env: GROWTH_IGNORE_IPS (comma-separated), GROWTH_SSH_HOST, GROWTH_LOG_PATH, GITHUB_TOKEN
 *
 * Writes only the report file (default reports/<ISO week>.md, gitignored). Missing evidence is
 * reported as unmeasured, never as zero. Exits 0 after writing a report, 2 on usage errors.
 */
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CLASSES, summarizeAccessLogs } from "./logs.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const DAY_MS = 24 * 60 * 60 * 1000;
const UA = "bdesign-growth-pulse/1.0";

const HELP = `Usage: pnpm growth:pulse [options]

Options:
  --days N          Window length in days for npm and access-log comparisons (default 7)
  --out FILE        Report path (default reports/<ISO week>.md)
  --stdout          Print the report instead of writing a file
  --no-logs         Skip the SSH access-log collector
  --ssh-host HOST   Docs host for access logs (default: GROWTH_SSH_HOST or seoul-derp)
  --log-path PATH   Nginx access log on the docs host (default: GROWTH_LOG_PATH)
  --ignore-ip IP    Exclude this IP from access-log counts (repeatable)
  --help            Show this help

Environment:
  GROWTH_IGNORE_IPS  Comma-separated IPs to exclude (your own machine / office)
  GROWTH_SSH_HOST    SSH host name for access logs
  GROWTH_LOG_PATH    Nginx access log path on that host
  GITHUB_TOKEN       Optional token for GitHub API requests
`;

function usageError(message) {
  console.error(`growth:pulse: ${message}\n`);
  console.error(HELP.trim());
  process.exit(2);
}

export function parseArgs(argv) {
  const envIgnores = (process.env.GROWTH_IGNORE_IPS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const options = {
    days: 7,
    out: null,
    stdout: false,
    logs: true,
    sshHost: process.env.GROWTH_SSH_HOST || "seoul-derp",
    logPath: process.env.GROWTH_LOG_PATH || "/var/log/nginx/bdesign.access.log",
    ignoreIps: envIgnores,
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = () => {
      const next = argv[index + 1];
      if (next === undefined) usageError(`${arg} needs a value`);
      index += 1;
      return next;
    };
    switch (arg) {
      case "--days": {
        const parsed = Number(value());
        if (!Number.isInteger(parsed) || parsed < 1)
          usageError("--days must be a positive integer");
        options.days = parsed;
        break;
      }
      case "--out":
        options.out = value();
        break;
      case "--stdout":
        options.stdout = true;
        break;
      case "--no-logs":
        options.logs = false;
        break;
      case "--ssh-host":
        options.sshHost = value();
        break;
      case "--log-path":
        options.logPath = value();
        break;
      case "--ignore-ip":
        options.ignoreIps.push(value());
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        usageError(`unknown argument ${arg}`);
    }
  }
  options.ignoreIps = [...new Set(options.ignoreIps)];
  return options;
}

export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNumber = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((d - yearStart) / DAY_MS + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function readRepoContext() {
  const tokens = readJson(join(ROOT, "packages/tokens/package.json"));
  const react = readJson(join(ROOT, "packages/react/package.json"));
  const repository = react.repository?.url ?? tokens.repository?.url ?? "";
  const repoMatch = /github\.com[/:]([^/]+)\/([^/.]+)/.exec(repository);
  const repo = repoMatch ? `${repoMatch[1]}/${repoMatch[2]}` : "bignosecss/bdesign";
  const origin = (react.homepage ?? tokens.homepage ?? "https://bdesign.bignose.xyz").replace(
    /\/+$/,
    "",
  );
  return { repo, origin, packages: [tokens.name, react.name] };
}

async function fetchText(url, { headers = {}, timeoutMs = 15000 } = {}) {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": UA, ...headers },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await response.text();
    return { ok: response.ok, status: response.status, text };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      text: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function githubHeaders() {
  const headers = { accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

function ghApiJson(path) {
  const result = spawnSync("gh", ["api", path], { encoding: "utf8", timeout: 15000 });
  if (result.error || result.status !== 0) return null;
  try {
    return JSON.parse(result.stdout);
  } catch {
    return null;
  }
}

async function collectGitHub(repo) {
  const headers = githubHeaders();
  let data = null;
  let error = null;
  const response = await fetchText(`https://api.github.com/repos/${repo}`, { headers });
  if (response.ok) {
    try {
      data = JSON.parse(response.text);
    } catch {
      error = "invalid JSON";
    }
  } else {
    error = response.error ?? `HTTP ${response.status}`;
    data = ghApiJson(`repos/${repo}`);
    if (data) error = null;
  }
  if (!data) return { ok: false, error: error ?? "no data" };

  let latestTag = null;
  const release = await fetchText(`https://api.github.com/repos/${repo}/releases/latest`, {
    headers,
  });
  if (release.ok) {
    try {
      latestTag = JSON.parse(release.text).tag_name ?? null;
    } catch {
      latestTag = null;
    }
  } else {
    const fallback = ghApiJson(`repos/${repo}/releases/latest`);
    latestTag = fallback?.tag_name ?? null;
  }
  return {
    ok: true,
    stars: Number(data.stargazers_count) || 0,
    forks: Number(data.forks_count) || 0,
    watchers: Number(data.subscribers_count) || 0,
    openIssues: Number(data.open_issues_count) || 0,
    defaultBranch: data.default_branch ?? "",
    pushedAt: data.pushed_at ?? null,
    createdAt: data.created_at ?? null,
    latestTag,
  };
}

async function collectNpm(packages, now, days) {
  const end = now.toISOString().slice(0, 10);
  const start = new Date(now.getTime() - days * DAY_MS).toISOString().slice(0, 10);
  const results = [];
  for (const name of packages) {
    const response = await fetchText(
      `https://api.npmjs.org/downloads/range/${start}:${end}/${name}`,
    );
    if (!response.ok) {
      results.push({ name, ok: false, error: response.error ?? `HTTP ${response.status}` });
      continue;
    }
    let payload;
    try {
      payload = JSON.parse(response.text);
    } catch {
      results.push({ name, ok: false, error: "invalid JSON" });
      continue;
    }
    if (!Array.isArray(payload.downloads)) {
      results.push({ name, ok: false, error: payload.error ?? "no downloads series" });
      continue;
    }
    const daily = payload.downloads.map((entry) => ({
      day: entry.day,
      downloads: Number(entry.downloads) || 0,
    }));
    results.push({
      name,
      ok: true,
      last7: daily.slice(-7).reduce((sum, entry) => sum + entry.downloads, 0),
      prev7: daily.slice(-14, -7).reduce((sum, entry) => sum + entry.downloads, 0),
      total: daily.slice(-days).reduce((sum, entry) => sum + entry.downloads, 0),
      daily,
    });
  }
  return results;
}

async function collectSite(origin) {
  const endpoints = [
    { key: "Registry catalog", path: "/r/registry.json" },
    { key: "llms.txt", path: "/llms.txt" },
    { key: "llms-full.txt", path: "/llms-full.txt" },
    { key: "design.md", path: "/design.md" },
    { key: "Sitemap", path: "/sitemap.xml" },
    { key: "robots.txt", path: "/robots.txt" },
  ];
  const rows = [];
  for (const endpoint of endpoints) {
    const response = await fetchText(`${origin}${endpoint.path}`);
    let note = "";
    if (response.ok) {
      if (endpoint.path === "/r/registry.json") {
        try {
          const payload = JSON.parse(response.text);
          note = `${Array.isArray(payload.items) ? payload.items.length : 0} items`;
        } catch {
          note = "invalid JSON";
        }
      } else if (endpoint.path === "/sitemap.xml") {
        const count = (response.text.match(/<loc>/g) ?? []).length;
        note = `${count} URLs`;
      } else if (endpoint.path.endsWith(".md") || endpoint.path.endsWith(".txt")) {
        note = `${response.text.split("\n").length.toLocaleString("en-US")} lines`;
      }
    } else {
      note = response.error ?? "unreachable";
    }
    rows.push({
      key: endpoint.key,
      path: endpoint.path,
      status: response.status,
      ok: response.ok,
      bytes: Buffer.byteLength(response.text, "utf8"),
      note,
    });
  }
  return rows;
}

function collectAccessLogs({ host, logPath, now, days, ignoreIps, origin }) {
  if (!/^[A-Za-z0-9_./-]+$/.test(logPath)) {
    return { ok: false, error: `invalid log path ${logPath}` };
  }
  const slash = logPath.lastIndexOf("/");
  const dir = slash <= 0 ? "/" : logPath.slice(0, slash);
  const base = logPath.slice(slash + 1);
  const remote = [
    `gzip -dc ${dir}/${base}*.gz 2>/dev/null`,
    `cat ${logPath} 2>/dev/null`,
    `for f in ${dir}/${base}-[0-9]*; do [ -f "$f" ] || continue; case "$f" in *.gz) ;; *) cat "$f" ;; esac; done`,
  ].join("; ");
  const result = spawnSync("ssh", ["-o", "BatchMode=yes", "-o", "ConnectTimeout=8", host, remote], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    timeout: 60000,
  });
  if (result.error) return { ok: false, error: `ssh ${host}: ${result.error.message}` };
  if (!result.stdout || !result.stdout.trim()) {
    const detail = (result.stderr ?? "").trim();
    return { ok: false, error: `ssh ${host}: ${detail || `exit ${result.status}`}` };
  }
  const lines = result.stdout.split("\n");
  return {
    ok: true,
    ...summarizeAccessLogs(lines, { now, days, ignoreIps, origin }),
  };
}

const fmt = (value) => (typeof value === "number" ? value.toLocaleString("en-US") : String(value));

function formatDelta(current, previous) {
  const diff = current - previous;
  if (previous === 0) return diff === 0 ? "0" : `${diff > 0 ? "+" : ""}${fmt(diff)}`;
  const pct = (diff / previous) * 100;
  return `${diff > 0 ? "+" : ""}${fmt(diff)} (${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%)`;
}

function formatTop(entries, { limit = 6, key = "name" } = {}) {
  if (!entries.length) return "none";
  const shown = entries.slice(0, limit).map((entry) => `${entry[key]} (${fmt(entry.count)})`);
  if (entries.length > limit) shown.push(`… ${entries.length - limit} more`);
  return shown.join(", ");
}

function formatClassCounts(byClass) {
  const parts = Object.entries(byClass)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `${name} ${fmt(count)}`);
  return parts.length ? parts.join(", ") : "none";
}

function renderSignals(data) {
  const lines = [];
  const logs = data.logs;
  if (logs.ok) {
    const cliInstalls = logs.current.registry.byClass.cli ?? 0;
    lines.push(
      cliInstalls > 0
        ? `- **shadcn CLI registry fetches**: ${fmt(cliInstalls)} (browser/other clients excluded; ignored IPs excluded).`
        : "- **shadcn CLI registry fetches**: none observed in the window.",
    );
    const aiTotal = logs.current.byClass["ai-agent"].requests;
    lines.push(
      aiTotal > 0
        ? `- **AI crawler/agent requests**: ${fmt(aiTotal)} (${formatTop(logs.current.aiAgents)}).`
        : "- **AI crawler/agent requests**: none observed in the window.",
    );
    const searchTotal = logs.current.byClass["search-bot"].requests;
    lines.push(
      searchTotal > 0
        ? `- **Search crawler requests**: ${fmt(searchTotal)} (${formatTop(logs.current.searchBots)}).`
        : "- **Search crawler requests**: none observed in the window.",
    );
    lines.push(
      `- **Markdown / LLM endpoint fetches**: ${fmt(logs.current.markdown.fetches)} (previous window ${fmt(logs.previous.markdown.fetches)}).`,
    );
  } else {
    lines.push(`- **Access logs**: unmeasured (${logs.error}).`);
  }
  const npmOk = data.npm.filter((entry) => entry.ok);
  if (npmOk.length) {
    const last7 = npmOk.reduce((sum, entry) => sum + entry.last7, 0);
    const prev7 = npmOk.reduce((sum, entry) => sum + entry.prev7, 0);
    lines.push(
      `- **npm downloads (last 7 days, all packages)**: ${fmt(last7)} vs ${fmt(prev7)} prior (${formatDelta(last7, prev7)}).`,
    );
  } else {
    lines.push("- **npm downloads**: unmeasured.");
  }
  if (data.github.ok) {
    lines.push(
      `- **GitHub**: ${fmt(data.github.stars)} stars, ${fmt(data.github.forks)} forks, ${fmt(data.github.openIssues)} open issues + PRs, latest release ${data.github.latestTag ?? "none"}.`,
    );
  } else {
    lines.push(`- **GitHub**: unmeasured (${data.github.error}).`);
  }
  return lines.join("\n");
}

export function renderReport(data) {
  const { generatedAt, week, days, origin, repo, packages, ignoreIps } = data;
  const parts = [];
  parts.push(`# Growth Pulse — ${week}`);
  parts.push("");
  parts.push(`- Generated: ${generatedAt}`);
  parts.push(`- Window: last ${days} day(s); npm uses trailing 7-day totals`);
  parts.push(`- Origin: ${origin}`);
  parts.push(`- Repository: ${repo}`);
  parts.push(`- Packages: ${packages.map((name) => `\`${name}\``).join(", ")}`);
  parts.push(
    `- Ignored IPs: ${ignoreIps.length ? ignoreIps.join(", ") : "none configured (set GROWTH_IGNORE_IPS)"}`,
  );

  parts.push("");
  parts.push("## Signals");
  parts.push("");
  parts.push(renderSignals(data));

  parts.push("");
  parts.push("## npm downloads");
  parts.push("");
  const npmOk = data.npm.filter((entry) => entry.ok);
  const npmFailed = data.npm.filter((entry) => !entry.ok);
  if (npmOk.length) {
    parts.push("| Package | Last 7d | Prior 7d | Δ | Window total |");
    parts.push("| --- | ---: | ---: | ---: | ---: |");
    for (const entry of npmOk) {
      parts.push(
        `| \`${entry.name}\` | ${fmt(entry.last7)} | ${fmt(entry.prev7)} | ${formatDelta(entry.last7, entry.prev7)} | ${fmt(entry.total)} |`,
      );
    }
    if (npmOk.length > 1) {
      const last7 = npmOk.reduce((sum, entry) => sum + entry.last7, 0);
      const prev7 = npmOk.reduce((sum, entry) => sum + entry.prev7, 0);
      const total = npmOk.reduce((sum, entry) => sum + entry.total, 0);
      parts.push(
        `| **All packages** | **${fmt(last7)}** | **${fmt(prev7)}** | **${formatDelta(last7, prev7)}** | **${fmt(total)}** |`,
      );
    }
    const daily = new Map();
    for (const entry of npmOk) {
      for (const point of entry.daily) {
        daily.set(point.day, (daily.get(point.day) ?? 0) + point.downloads);
      }
    }
    const recent = [...daily.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-7);
    parts.push("");
    parts.push(
      `Daily (last 7): ${recent.map(([day, count]) => `${day.slice(5)}: ${fmt(count)}`).join(" · ")}`,
    );
  } else {
    parts.push("unmeasured: no package series returned.");
  }
  for (const entry of npmFailed) {
    parts.push(`- \`${entry.name}\`: unmeasured (${entry.error})`);
  }

  parts.push("");
  parts.push("## GitHub");
  parts.push("");
  if (data.github.ok) {
    const github = data.github;
    parts.push("| Metric | Value |");
    parts.push("| --- | --- |");
    parts.push(`| Stars | ${fmt(github.stars)} |`);
    parts.push(`| Forks | ${fmt(github.forks)} |`);
    parts.push(`| Watchers | ${fmt(github.watchers)} |`);
    parts.push(`| Open issues + PRs | ${fmt(github.openIssues)} |`);
    parts.push(`| Latest release | ${github.latestTag ?? "none"} |`);
    parts.push(`| Last push | ${github.pushedAt ?? "unknown"} |`);
    parts.push(`| Created | ${github.createdAt ?? "unknown"} |`);
  } else {
    parts.push(`unmeasured (${data.github.error}).`);
  }

  parts.push("");
  parts.push("## Site endpoints");
  parts.push("");
  parts.push("| Endpoint | Status | Bytes | Notes |");
  parts.push("| --- | ---: | ---: | --- |");
  for (const row of data.site) {
    parts.push(`| \`${row.path}\` | ${row.status || "error"} | ${fmt(row.bytes)} | ${row.note} |`);
  }

  parts.push("");
  parts.push("## Access logs");
  parts.push("");
  const logs = data.logs;
  if (!logs.ok) {
    parts.push(`unmeasured (${logs.error}).`);
  } else {
    parts.push(
      `- Parsed ${fmt(logs.parsed)} lines (${fmt(logs.parseFailures)} malformed/probe lines); log range ${logs.firstSeen ?? "unknown"} → ${logs.lastSeen ?? "unknown"}; outside both windows: ${fmt(logs.outOfRange)}`,
    );
    parts.push(
      `- Current window: ${logs.windows.current.from} → ${logs.windows.current.to}; previous window: ${logs.windows.previous.from} → ${logs.windows.previous.to}`,
    );
    parts.push(
      `- Ignored self IPs: ${fmt(logs.ignored.requests)} requests from ${fmt(logs.ignored.uniqueIps)} IP(s)`,
    );
    parts.push("");
    parts.push("| Class | Window | Previous | Unique IPs (window) |");
    parts.push("| --- | ---: | ---: | ---: |");
    for (const cls of CLASSES) {
      const current = logs.current.byClass[cls];
      const previous = logs.previous.byClass[cls];
      if (current.requests === 0 && previous.requests === 0) continue;
      parts.push(
        `| ${cls} | ${fmt(current.requests)} | ${fmt(previous.requests)} | ${fmt(current.uniqueIps)} |`,
      );
    }
    parts.push("");
    parts.push("### Agent-facing endpoints");
    parts.push("");
    const registry = logs.current.registry;
    const previousRegistry = logs.previous.registry;
    parts.push(
      `- **Registry items (\`/r/*.json\`)**: ${fmt(registry.itemFetches)} fetches (previous ${fmt(previousRegistry.itemFetches)}); by class: ${formatClassCounts(registry.byClass)}; catalog (\`/r/registry.json\`): ${fmt(registry.catalogFetches)}`,
    );
    if (registry.items.length)
      parts.push(`  - Top items: ${formatTop(registry.items, { limit: 8 })}`);
    if (registry.ips.length) {
      parts.push(`  - Top IPs: ${formatTop(registry.ips, { limit: 5, key: "name" })}`);
    }
    const markdown = logs.current.markdown;
    const previousMarkdown = logs.previous.markdown;
    parts.push(
      `- **Markdown & LLM text (\`*.md\`, \`llms*.txt\`)**: ${fmt(markdown.fetches)} fetches (previous ${fmt(previousMarkdown.fetches)}); by class: ${formatClassCounts(markdown.byClass)}`,
    );
    if (markdown.paths.length) {
      parts.push(`  - Top paths: ${formatTop(markdown.paths, { limit: 8 })}`);
    }
    const aiAgents = logs.current.aiAgents;
    const aiTotal = logs.current.byClass["ai-agent"].requests;
    parts.push(
      `- **AI crawlers/agents**: ${fmt(aiTotal)} requests (previous ${fmt(logs.previous.byClass["ai-agent"].requests)})${aiAgents.length ? `; ${formatTop(aiAgents, { limit: 8 })}` : ""}`,
    );
    const searchBots = logs.current.searchBots;
    const searchTotal = logs.current.byClass["search-bot"].requests;
    parts.push(
      `- **Search crawlers**: ${fmt(searchTotal)} requests (previous ${fmt(logs.previous.byClass["search-bot"].requests)})${searchBots.length ? `; ${formatTop(searchBots, { limit: 8 })}` : ""}`,
    );
    const browser = logs.current.browser;
    parts.push(
      `- **Browser page views**: ${fmt(browser.pageViews)} (previous ${fmt(logs.previous.browser.pageViews)}); top pages: ${formatTop(browser.pages, { limit: 8 })}; external referrers: ${formatTop(browser.referers, { limit: 5 })}`,
    );
  }

  const unmeasured = [];
  for (const entry of npmFailed) unmeasured.push(`npm \`${entry.name}\`: ${entry.error}`);
  if (!data.github.ok) unmeasured.push(`GitHub: ${data.github.error}`);
  for (const row of data.site) {
    if (!row.ok) unmeasured.push(`site \`${row.path}\`: ${row.note}`);
  }
  if (!logs.ok) unmeasured.push(`access logs: ${logs.error}`);
  if (unmeasured.length) {
    parts.push("");
    parts.push("## Unmeasured");
    parts.push("");
    for (const item of unmeasured) parts.push(`- ${item}`);
  }

  parts.push("");
  return parts.join("\n");
}

export async function buildReport(options, now = new Date()) {
  const { repo, origin, packages } = readRepoContext();
  const days = options.days;
  const [npm, github, site] = await Promise.all([
    collectNpm(packages, now, days),
    collectGitHub(repo),
    collectSite(origin),
  ]);
  const logs = options.logs
    ? collectAccessLogs({
        host: options.sshHost,
        logPath: options.logPath,
        now,
        days,
        ignoreIps: options.ignoreIps,
        origin,
      })
    : { ok: false, error: "skipped (--no-logs)" };
  const data = {
    generatedAt: now.toISOString(),
    week: isoWeek(now),
    days,
    origin,
    repo,
    packages,
    ignoreIps: options.ignoreIps,
    npm,
    github,
    site,
    logs,
  };
  return { data, markdown: renderReport(data) };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(HELP);
    return;
  }
  const now = new Date();
  const { data, markdown } = await buildReport(options, now);
  if (options.stdout) {
    process.stdout.write(markdown);
    return;
  }
  const outPath = options.out
    ? resolve(process.cwd(), options.out)
    : join(ROOT, "reports", `${data.week}.md`);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, markdown);
  console.log(`Growth Pulse ${data.week} → ${relative(ROOT, outPath)}`);
  const npmOk = data.npm.filter((entry) => entry.ok);
  const last7 = npmOk.reduce((sum, entry) => sum + entry.last7, 0);
  const prev7 = npmOk.reduce((sum, entry) => sum + entry.prev7, 0);
  const cliInstalls = data.logs.ok ? data.logs.current.registry.byClass.cli : "n/a";
  const stars = data.github.ok ? data.github.stars : "n/a";
  const npmSummary = npmOk.length ? `npm 7d ${fmt(last7)} (prev ${fmt(prev7)})` : "npm n/a";
  console.log(
    `  ${npmSummary} · stars ${stars} · shadcn CLI registry fetches ${cliInstalls} · logs ${data.logs.ok ? "ok" : "unmeasured"}`,
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
