#!/usr/bin/env node
/**
 * SEO empirical gate auditor (G1–G7) for the bdesign static docs export.
 *
 * Reads the versioned fixtures under apps/docs/seo/ (URL sets, unknown paths,
 * redirect expectations, bot manifest, CWV URLs, config), fetches raw HTTP with
 * curl and no JavaScript or cookies, validates JSON-LD against
 * validator.schema.org, runs Lighthouse mobile lab CWV through LHCI when
 * required, and writes raw evidence plus summary.json / summary.txt /
 * baseline.txt under --out.
 *
 * Exits 0 only when the verdict is PASS, except with --baseline or
 * --report-only (which always exit 0 after writing artifacts). Missing evidence
 * is unmeasured, never pass.
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { botManifestStatus, detectChallenge, loadBotManifest } from "./lib/bots.mjs";
import { lhciPlan, runLabCwv } from "./lib/cwv.mjs";
import {
  AUDIT_UA,
  createScratchDir,
  fetchRaw,
  fetchStatus,
  getCurlVersion,
  removeScratchDir,
  walkUrl,
} from "./lib/fetch.mjs";
import { extractPageSignals, hasNoindexDirective, resolveHref } from "./lib/html.mjs";
import { validateRedirectCase, validateRedirectFixture } from "./lib/redirects.mjs";
import { computeVerdict, exitCodeForVerdict, formatGateLine } from "./lib/report.mjs";
import { parseRobots } from "./lib/robots.mjs";
import {
  buildJsonLdValidationHtml,
  fieldInventory,
  findMissingRequiredFields,
  findMissingRequiredTypes,
  findUnconsumedFields,
  findVisibilityFailures,
  groupByJsonLdShape,
  parseJsonLdBlocks,
  requiredTypeGroupsForPath,
  validateWithSchemaOrg,
} from "./lib/schema.mjs";
import {
  computeSitemapFreshness,
  diffSitemapUrls,
  extractSitemap,
  parseHttpDate,
} from "./lib/sitemap.mjs";
import {
  absoluteUrl,
  hashUrlSet,
  loadUrlSet,
  normalizeOrigin,
  toFetchUrl,
  toLogicalUrl,
  validateUrlSet,
} from "./lib/urls.mjs";
import {
  formatRunId,
  mapLimit,
  sha256Hex,
  slugifyPath,
  tsvCell,
  uniqueSlugs,
} from "./lib/util.mjs";
import { buildG1, buildG2 } from "./lib/gates-index-head.mjs";
import { buildG3, buildG4 } from "./lib/gates-status-sitemap.mjs";
import { buildG5 } from "./lib/gates-schema.mjs";
import { buildG6, buildG6Skipped, buildG7, buildG7Skipped } from "./lib/gates-perf-geo.mjs";
import { buildCommandLine, renderBaselineNotes, renderSummaryText } from "./lib/render.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCS_SEO_DIR = resolve(HERE, "..", "..", "seo");
const REPO_ROOT = resolve(HERE, "..", "..", "..", "..");
const SAMPLE_SEED = "bdesign-seo-audit-v1";
const RECORD_CONCURRENCY = 4;
const UNKNOWN_CONCURRENCY = 6;

const HELP = `Usage: node apps/docs/scripts/seo/audit.mjs [options]

Options:
  --origin <url>            Origin to fetch (default http://127.0.0.1:4173)
  --site-origin <url>       Public canonical origin (default config.siteOrigin)
  --urls <file>             Indexable URL set (default apps/docs/seo/urls.target.json)
  --out <dir>               Artifact directory (default apps/docs/.seo-audit/<runId>)
  --config <file>           Config JSON (default apps/docs/seo/config.json)
  --bots <file>             Bot manifest (default apps/docs/seo/bots.json)
  --redirects <file>        Redirect expectations (default apps/docs/seo/redirects.json)
  --unknown-paths <file>    Unknown path sample (default apps/docs/seo/unknown-paths.txt)
  --cwv-urls <file>         Representative CWV URLs (default apps/docs/seo/cwv-urls.json)
  --revalidate-seconds <n>  Override declared sitemap revalidation interval
  --run-id <iso>            Set run id (YYYY-MM-DDTHH:MM:SSZ; gate uses this)
  --static-dir <dir>        Local export dir for sitemap file-mtime freshness fallback
  --validator-ssh <host>    Validate JSON-LD through this SSH host's egress (default env SEO_VALIDATOR_SSH)
  --baseline                Baseline/report-only mode: exit 0 after writing artifacts
  --report-only             Same exit behavior as --baseline
  --skip-cwv                Development only: skip LHCI lab CWV (leaves G6 unmeasured)
  --continue-on-fail        Run later gates for diagnostics even after G1–G5 fail
  --help                    Show this help
`;

const VALUE_OPTIONS = new Set([
  "--origin",
  "--site-origin",
  "--urls",
  "--out",
  "--config",
  "--bots",
  "--redirects",
  "--unknown-paths",
  "--cwv-urls",
  "--revalidate-seconds",
  "--run-id",
  "--static-dir",
  "--validator-ssh",
]);
const BOOLEAN_FLAGS = new Set([
  "--baseline",
  "--report-only",
  "--skip-cwv",
  "--continue-on-fail",
  "--help",
]);

function parseCli(argv) {
  const options = {};
  const flags = new Set();
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h") {
      flags.add("--help");
      continue;
    }
    if (!arg.startsWith("--")) throw new Error(`unknown argument: ${arg}`);
    const equals = arg.indexOf("=");
    const key = equals >= 0 ? arg.slice(0, equals) : arg;
    if (BOOLEAN_FLAGS.has(key)) {
      if (equals >= 0) throw new Error(`option ${key} does not take a value`);
      flags.add(key);
      continue;
    }
    if (VALUE_OPTIONS.has(key)) {
      const value = equals >= 0 ? arg.slice(equals + 1) : argv[++index];
      if (value === undefined || value === "") throw new Error(`missing value for ${key}`);
      options[key] = value;
      continue;
    }
    throw new Error(`unknown option: ${key}`);
  }
  return { options, flags };
}

function relativeToRepo(filePath) {
  const rel = relative(REPO_ROOT, filePath);
  return rel && !rel.startsWith("..") ? rel : filePath;
}

function resolveInput(options, key, defaultPath) {
  return options[key] ? resolve(process.cwd(), options[key]) : defaultPath;
}

function parseUnknownPaths(text) {
  const paths = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (paths.length === 0) throw new Error("unknown-paths file is empty");
  const seen = new Set();
  for (const path of paths) {
    if (!path.startsWith("/")) throw new Error(`unknown path must start with /: ${path}`);
    if (seen.has(path)) throw new Error(`duplicate unknown path: ${path}`);
    seen.add(path);
  }
  return paths;
}

function parseCwvPaths(fixture, urlSet) {
  const sets = fixture?.sets ?? {};
  const source = Array.isArray(sets[urlSet.name]) ? sets[urlSet.name] : (sets.target ?? []);
  const allowed = new Set(urlSet.urls);
  const paths = [];
  for (const path of Array.isArray(source) ? source : []) {
    if (allowed.has(path) && !paths.includes(path)) paths.push(path);
  }
  return paths;
}

async function main() {
  let cli;
  try {
    cli = parseCli(process.argv.slice(2));
  } catch (error) {
    console.error(`seo audit: ${error.message}`);
    return 2;
  }
  if (cli.flags.has("--help")) {
    console.log(HELP);
    return 0;
  }
  const scratch = await createScratchDir();
  try {
    return await runAudit(cli, process.argv.slice(2), scratch);
  } finally {
    await removeScratchDir(scratch);
  }
}

async function runAudit(cli, rawArgs, scratch) {
  const { options, flags } = cli;
  const baseline = flags.has("--baseline");
  const reportOnly = baseline || flags.has("--report-only");
  const explicitContinue = flags.has("--continue-on-fail");
  const continueOnFail = explicitContinue || reportOnly;
  const skipCwv = flags.has("--skip-cwv");

  const runDate = new Date();
  const runId = options["--run-id"] ?? formatRunId(runDate);
  if (options["--run-id"] && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(runId)) {
    throw new Error("--run-id must match YYYY-MM-DDTHH:MM:SSZ");
  }
  const log = (line) => console.log(line);

  const configPath = resolveInput(options, "--config", join(DOCS_SEO_DIR, "config.json"));
  const config = JSON.parse(await readFile(configPath, "utf8"));
  const fetchOrigin = normalizeOrigin(options["--origin"] ?? "http://127.0.0.1:4173", "--origin");
  const siteOrigin = normalizeOrigin(
    options["--site-origin"] ?? config.siteOrigin ?? fetchOrigin,
    "site origin",
  );
  const originCtx = { siteOrigin, fetchOrigin };
  const validatorSshRaw = options["--validator-ssh"] ?? process.env.SEO_VALIDATOR_SSH ?? null;
  if (validatorSshRaw !== null && !/^[A-Za-z0-9._@-]+$/.test(validatorSshRaw)) {
    throw new Error("--validator-ssh must be a valid SSH host name");
  }
  const validatorSsh = validatorSshRaw || null;
  const validatorTransport = validatorSsh ? `ssh:${validatorSsh}` : "direct";
  const outDir = options["--out"]
    ? resolve(process.cwd(), options["--out"])
    : join(REPO_ROOT, "apps/docs/.seo-audit", runId);
  const urlsFile = resolveInput(options, "--urls", join(DOCS_SEO_DIR, "urls.target.json"));
  const botsFile = resolveInput(options, "--bots", join(DOCS_SEO_DIR, "bots.json"));
  const redirectsFile = resolveInput(options, "--redirects", join(DOCS_SEO_DIR, "redirects.json"));
  const unknownFile = resolveInput(
    options,
    "--unknown-paths",
    join(DOCS_SEO_DIR, "unknown-paths.txt"),
  );
  const cwvFile = resolveInput(options, "--cwv-urls", join(DOCS_SEO_DIR, "cwv-urls.json"));

  await mkdir(outDir, { recursive: true });
  const writeOut = async (relPath, content) => {
    const full = join(outDir, relPath);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content, "utf8");
  };

  const urlSet = loadUrlSet(urlsFile);
  const urlValidation = validateUrlSet(urlSet);
  const absoluteUrls = urlSet.urls.map((path) => absoluteUrl(siteOrigin, path));
  const indexableSetHash = hashUrlSet(absoluteUrls);
  const unknownPaths = parseUnknownPaths(await readFile(unknownFile, "utf8"));
  const redirectFixture = JSON.parse(await readFile(redirectsFile, "utf8"));
  const redirectValidation = validateRedirectFixture(redirectFixture);
  if (!redirectValidation.valid) {
    throw new Error(`invalid redirects fixture: ${redirectValidation.errors.join("; ")}`);
  }
  const cwvFixture = JSON.parse(await readFile(cwvFile, "utf8"));
  const cwvPaths = parseCwvPaths(cwvFixture, urlSet);
  const bots = loadBotManifest(botsFile);
  const curlVersion = await getCurlVersion();
  const lhciInfo = lhciPlan();
  const tools = {
    node: process.version,
    curl: curlVersion,
    lhci: lhciInfo.version,
    lhciSource: lhciInfo.source,
    schemaValidator: {
      endpoint: "https://validator.schema.org/validate",
      transport: validatorTransport,
      sshHost: validatorSsh,
    },
  };
  const revalidateRaw = options["--revalidate-seconds"] ?? config.revalidateSeconds ?? null;
  const revalidateSeconds = revalidateRaw === null ? null : Number(revalidateRaw);
  if (
    revalidateSeconds !== null &&
    (!Number.isFinite(revalidateSeconds) || revalidateSeconds <= 0)
  ) {
    throw new Error("--revalidate-seconds must be a positive number");
  }

  /* robots.txt -------------------------------------------------------------- */
  const robotsUrl = absoluteUrl(siteOrigin, "/robots.txt");
  const robotsResponse = await fetchRaw(toFetchUrl(robotsUrl, originCtx), {
    userAgent: AUDIT_UA,
    scratch,
  });
  const robotsPresent =
    robotsResponse.ok &&
    robotsResponse.status === 200 &&
    !/html/i.test(robotsResponse.contentType ?? "");
  const robotsParsed = robotsPresent ? parseRobots(robotsResponse.body) : null;
  const robotsContext = {
    url: robotsUrl,
    status: robotsResponse.ok ? robotsResponse.status : null,
    error: robotsResponse.error,
    present: robotsPresent,
    parsed: robotsParsed,
  };
  await writeOut("robots.txt", robotsPresent ? robotsResponse.body : "");
  await writeOut(
    "robots.evidence.json",
    `${JSON.stringify(
      {
        url: robotsUrl,
        fetchUrl: toFetchUrl(robotsUrl, originCtx),
        status: robotsContext.status,
        contentType: robotsResponse.contentType ?? null,
        bytes: robotsResponse.bytes ?? null,
        sha256:
          robotsResponse.ok && robotsResponse.status === 200
            ? sha256Hex(robotsResponse.body)
            : null,
        present: robotsPresent,
        sitemapDirectives: robotsParsed?.sitemaps ?? [],
        treatedAs: robotsPresent
          ? "parsed"
          : robotsContext.status === null
            ? "unmeasured"
            : robotsContext.status === 404
              ? "absent-allow"
              : "absent-non200",
        error: robotsResponse.error ?? null,
      },
      null,
      2,
    )}\n`,
  );

  /* sitemap ----------------------------------------------------------------- */
  const sitemapEvidence = {
    discoveredVia: robotsParsed?.sitemaps?.length ? "robots" : "fallback",
    robotsDirectives: robotsParsed?.sitemaps ?? [],
    files: [],
  };
  const sitemapEntries = [];
  const allLastmods = [];
  const visitedSitemaps = new Set();
  let childCounter = 0;

  const normalizeLogical = (loc, baseLogical) => {
    try {
      return toLogicalUrl(new URL(loc, baseLogical).href, originCtx);
    } catch {
      return null;
    }
  };

  const fetchSitemapFile = async (logicalUrl, depth, fileLabel) => {
    if (visitedSitemaps.has(logicalUrl) || sitemapEvidence.files.length >= 25 || depth > 3) {
      return;
    }
    visitedSitemaps.add(logicalUrl);
    const fetchUrl = toFetchUrl(logicalUrl, originCtx);
    const walk = await walkUrl(fetchUrl, { userAgent: AUDIT_UA, scratch, maxHops: 3 });
    const finalLogical = toLogicalUrl(walk.finalUrl, originCtx);
    const fileRecord = {
      url: logicalUrl,
      fetchUrl,
      finalUrl: finalLogical,
      status: walk.finalStatus,
      contentType: walk.contentType ?? null,
      lastModified: walk.finalHeaders["last-modified"] ?? null,
      bytes: walk.bytes ?? null,
      sha256: walk.ok ? sha256Hex(walk.finalBody) : null,
      file: fileLabel,
      type: null,
      urlCount: null,
      error: walk.ok ? null : walk.error,
    };
    sitemapEvidence.files.push(fileRecord);
    if (!walk.ok || walk.finalStatus !== 200) return;
    await writeOut(fileLabel, walk.finalBody);
    const extracted = extractSitemap(walk.finalBody);
    fileRecord.type = extracted.type;
    if (extracted.type === "urlset") {
      fileRecord.urlCount = extracted.urls.length;
      for (const entry of extracted.urls) {
        if (entry.lastmod) allLastmods.push(entry.lastmod);
        const loc = normalizeLogical(entry.loc, logicalUrl);
        if (!loc) continue;
        const alternates = [];
        for (const alt of entry.alternates) {
          const href = normalizeLogical(alt.href, logicalUrl);
          if (href) alternates.push({ hreflang: alt.hreflang, href });
        }
        sitemapEntries.push({ loc, lastmod: entry.lastmod, alternates, file: fileLabel });
      }
    } else if (extracted.type === "sitemapindex") {
      for (const child of extracted.sitemaps) {
        if (child.lastmod) allLastmods.push(child.lastmod);
        const childUrl = normalizeLogical(child.loc, logicalUrl);
        if (!childUrl) continue;
        childCounter += 1;
        const childSlug = slugifyPath(new URL(childUrl).pathname);
        await fetchSitemapFile(childUrl, depth + 1, `sitemaps/${childSlug}-${childCounter}.xml`);
      }
    }
  };

  const sitemapDirectives = robotsParsed?.sitemaps?.length
    ? robotsParsed.sitemaps
    : [absoluteUrl(siteOrigin, "/sitemap.xml")];
  let rootIndex = 0;
  for (const directive of sitemapDirectives) {
    const logical = normalizeLogical(directive, `${siteOrigin}/`);
    if (!logical) continue;
    rootIndex += 1;
    if (visitedSitemaps.has(logical)) continue;
    await fetchSitemapFile(
      logical,
      0,
      rootIndex === 1 ? "sitemap.xml" : `sitemaps/root-${rootIndex}.xml`,
    );
  }
  const rootFile = sitemapEvidence.files[0] ?? null;
  let jobTimestamp = null;
  let jobMs = -Infinity;
  for (const value of allLastmods) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms) && ms > jobMs) {
      jobMs = ms;
      jobTimestamp = value;
    }
  }
  const rootHeaderDate = rootFile?.status === 200 ? parseHttpDate(rootFile.lastModified) : null;
  let localFileDate = null;
  if (!jobTimestamp && !rootHeaderDate && rootFile?.status === 200 && options["--static-dir"]) {
    try {
      const staticRoot = resolve(process.cwd(), options["--static-dir"]);
      const sitemapPath = join(staticRoot, new URL(rootFile.finalUrl).pathname);
      localFileDate = (await stat(sitemapPath)).mtime;
    } catch {
      localFileDate = null;
    }
  }
  const generatedAt =
    jobTimestamp ??
    (rootHeaderDate ? rootHeaderDate.toISOString() : null) ??
    (localFileDate ? localFileDate.toISOString() : null);
  const generatedAtSource = jobTimestamp
    ? "sitemap-lastmod"
    : rootHeaderDate
      ? "last-modified-header"
      : localFileDate
        ? "static-file-mtime"
        : null;
  const freshness = computeSitemapFreshness({ generatedAt, now: runDate, revalidateSeconds });
  const actualLocations = sitemapEntries.map((entry) => entry.loc);
  const sitemapDiff = diffSitemapUrls(absoluteUrls, actualLocations);

  const diffLines = [
    `# expected: ${absoluteUrls.length} indexable URLs (${siteOrigin})`,
    `# sitemap entries: ${actualLocations.length} from ${sitemapEvidence.files.length} file(s)`,
    `# discovered via: ${sitemapEvidence.discoveredVia}`,
    `# missing: ${sitemapDiff.missing.length}; extra: ${sitemapDiff.extra.length}; duplicates: ${sitemapDiff.duplicates.length}`,
    ...sitemapDiff.missing.map((url) => `missing\t${url}`),
    ...sitemapDiff.extra.map((url) => `extra\t${url}`),
    ...sitemapDiff.duplicates.map((url) => `duplicate\t${url}`),
  ];
  await writeOut("sitemap-diff.txt", `${diffLines.join("\n")}\n`);

  const extraFetches = new Map();
  await mapLimit(sitemapDiff.extra, 4, async (url) => {
    const response = await fetchRaw(toFetchUrl(url, originCtx), { userAgent: AUDIT_UA, scratch });
    if (!response.ok) {
      extraFetches.set(url, { status: null, noindex: null, error: response.error });
      return;
    }
    const headerNoindex = hasNoindexDirective(response.headers["x-robots-tag"]);
    const signals = response.status === 200 ? extractPageSignals(response.body) : null;
    extraFetches.set(url, {
      status: response.status,
      noindex: signals ? signals.noindex || headerNoindex : headerNoindex || null,
      error: null,
    });
  });

  await writeOut(
    "sitemap.evidence.json",
    `${JSON.stringify(
      {
        discoveredVia: sitemapEvidence.discoveredVia,
        robotsDirectives: sitemapEvidence.robotsDirectives,
        generatedAt,
        generatedAtSource,
        revalidateSeconds,
        freshness,
        entriesCount: sitemapEntries.length,
        uniqueUrls: new Set(actualLocations).size,
        files: sitemapEvidence.files,
        extraFetches: [...extraFetches.entries()].map(([url, value]) => ({ url, ...value })),
      },
      null,
      2,
    )}\n`,
  );

  const sitemapNetworkError =
    sitemapEvidence.files.length === 0 ||
    sitemapEvidence.files.every((file) => file.status === null);
  const sitemapAvailable =
    sitemapEntries.length > 0 &&
    sitemapEvidence.files.some((file) => file.type === "urlset" && file.status === 200);
  const sitemapContext = {
    available: sitemapAvailable,
    networkError: sitemapNetworkError,
    diff: sitemapDiff,
  };

  /* indexable records ------------------------------------------------------- */
  const imageStatusCache = new Map();
  const cachedImageStatus = (fetchUrl) => {
    if (!imageStatusCache.has(fetchUrl)) {
      imageStatusCache.set(fetchUrl, fetchStatus(fetchUrl, { userAgent: AUDIT_UA, scratch }));
    }
    return imageStatusCache.get(fetchUrl);
  };

  const processIndexableUrl = async (path) => {
    const logicalUrl = absoluteUrl(siteOrigin, path);
    const fetchUrl = toFetchUrl(logicalUrl, originCtx);
    const walk = await walkUrl(fetchUrl, { userAgent: AUDIT_UA, scratch, maxHops: 6 });
    const redirectChain = walk.chain.map((hop) => ({
      url: toLogicalUrl(hop.url, originCtx),
      status: hop.status,
      location: toLogicalUrl(hop.location, originCtx),
    }));
    const finalUrl = toLogicalUrl(walk.finalUrl, originCtx);
    const record = {
      url: logicalUrl,
      path,
      status: walk.finalStatus,
      finalUrl,
      redirectChain,
      redirectHops: redirectChain.length,
      truncated: walk.truncated,
      title: null,
      description: null,
      canonicalCount: null,
      canonical: null,
      canonicalStatus: null,
      canonicalFetchError: null,
      og: { title: null, description: null, image: null, imageStatus: null },
      ogImageError: null,
      jsonLdTypes: null,
      jsonLdBlockCount: null,
      jsonLdErrors: null,
      jsonLdWarnings: null,
      jsonLdParseErrors: null,
      jsonLdValidation: null,
      jsonLdValidatorErrors: null,
      jsonLdValidatorError: null,
      jsonLdShapeHash: null,
      jsonLdShapeRepresentative: null,
      jsonLdMissingTypes: null,
      jsonLdMissingFields: null,
      jsonLdVisibilityFailures: null,
      jsonLdUnconsumedFields: null,
      rawTextLength: null,
      ttfbMs: null,
      bytes: null,
      htmlLang: null,
      hreflangs: null,
      markdownAlternates: null,
      noindex: null,
      metaRobots: null,
      xRobotsTag: null,
      contentType: null,
      fetchError: walk.ok ? null : walk.error,
    };
    const work = { record, fetchUrl, parsedJsonLd: null, rawText: "", jsonLdFields: [] };
    if (walk.truncated) record.note = "redirect chain exceeded max hops";
    if (!walk.ok) return work;
    const headerNoindex = hasNoindexDirective(walk.finalHeaders["x-robots-tag"]);
    record.xRobotsTag = walk.finalHeaders["x-robots-tag"] ?? null;
    record.contentType = walk.contentType ?? walk.finalHeaders["content-type"] ?? null;
    record.ttfbMs = walk.ttfbMs;
    record.bytes = walk.bytes;
    if (walk.finalStatus !== 200) {
      record.noindex = headerNoindex ? true : null;
      return work;
    }
    const signals = extractPageSignals(walk.finalBody);
    work.rawText = signals.rawText;
    work.parsedJsonLd = parseJsonLdBlocks(signals.jsonLdBlocks);
    record.title = signals.title;
    record.description = signals.description;
    const canonicalHrefs = signals.canonicalHrefs.map((href) => resolveHref(href, logicalUrl));
    record.canonicalCount = signals.canonicalHrefs.length;
    record.canonical = canonicalHrefs[0] ?? null;
    if (record.canonical) {
      const canonicalResult = await fetchStatus(toFetchUrl(record.canonical, originCtx), {
        userAgent: AUDIT_UA,
        scratch,
      });
      record.canonicalStatus = canonicalResult.status;
      if (!canonicalResult.ok) record.canonicalFetchError = canonicalResult.error;
    }
    record.og.title = signals.og.title;
    record.og.description = signals.og.description;
    record.og.image = resolveHref(signals.og.image, logicalUrl);
    if (record.og.image) {
      const imageResult = await cachedImageStatus(toFetchUrl(record.og.image, originCtx));
      record.og.imageStatus = imageResult.status;
      if (!imageResult.ok) record.ogImageError = imageResult.error ?? "fetch failed";
    }
    record.htmlLang = signals.htmlLang;
    record.hreflangs = signals.hreflangs.map((item) => ({
      hreflang: item.hreflang,
      href: resolveHref(item.href, logicalUrl),
    }));
    record.markdownAlternates = signals.markdownAlternates.map((href) => ({
      href: resolveHref(href, logicalUrl),
      status: null,
      error: null,
    }));
    record.metaRobots = signals.metaRobots;
    record.noindex = signals.noindex || headerNoindex;
    record.rawTextLength = signals.rawTextLength;
    record.jsonLdBlockCount = signals.jsonLdBlocks.length;
    record.jsonLdTypes = work.parsedJsonLd.types;
    record.jsonLdParseErrors = work.parsedJsonLd.parseErrors.length;
    record.jsonLdMissingTypes = [];
    record.jsonLdMissingFields = [];
    record.jsonLdVisibilityFailures = [];
    record.jsonLdUnconsumedFields = [];
    return work;
  };

  const works = await mapLimit(urlSet.urls, RECORD_CONCURRENCY, processIndexableUrl);
  const records = works.map((work) => work.record);
  const recordsByUrl = new Map(records.map((record) => [record.url, record]));
  const slugs = uniqueSlugs(urlSet.urls);

  /* markdown alternate statuses --------------------------------------------- */
  const markdownTargets = new Map();
  for (const work of works) {
    for (const entry of work.record.markdownAlternates ?? []) {
      if (entry.href && !markdownTargets.has(entry.href)) {
        markdownTargets.set(entry.href, toFetchUrl(entry.href, originCtx));
      }
    }
  }
  const markdownResults = new Map();
  await mapLimit(
    [...markdownTargets.entries()],
    RECORD_CONCURRENCY,
    async ([logical, fetchUrl]) => {
      const result = await fetchStatus(fetchUrl, { userAgent: AUDIT_UA, scratch });
      markdownResults.set(logical, result);
    },
  );
  for (const work of works) {
    for (const entry of work.record.markdownAlternates ?? []) {
      if (!entry.href) continue;
      const result = markdownResults.get(entry.href);
      entry.status = result?.ok ? result.status : null;
      entry.error = result && !result.ok ? result.error : null;
    }
  }

  /* JSON-LD required types/fields/visibility -------------------------------- */
  const jsonLdConfig = config.jsonLd ?? {};
  for (const work of works) {
    const record = work.record;
    if (record.status !== 200 || !work.parsedJsonLd) continue;
    const parsed = work.parsedJsonLd;
    const requiredGroups = requiredTypeGroupsForPath(jsonLdConfig.requiredTypeGroups, record.path);
    record.jsonLdMissingTypes = findMissingRequiredTypes(parsed.types, requiredGroups);
    record.jsonLdMissingFields = findMissingRequiredFields(
      parsed.nodes,
      jsonLdConfig.requiredFields,
    );
    record.jsonLdVisibilityFailures = findVisibilityFailures(
      parsed.objects,
      work.rawText,
      jsonLdConfig.visibleValueFields,
    );
    record.jsonLdUnconsumedFields = findUnconsumedFields(
      parsed.objects,
      jsonLdConfig.allowedFields,
    );
    work.jsonLdFields = fieldInventory(parsed.objects);
  }

  /* JSON-LD validator ------------------------------------------------------- */
  // Local parse/required/visibility/consumed checks run on every page above;
  // validator.schema.org is called once per distinct normalized schema shape
  // (types + field structure, ignoring scalar values) with backoff retries, and
  // each shape result is mapped to every member page.
  const validatorTargets = works.filter(
    (work) =>
      work.record.status === 200 && work.parsedJsonLd && work.parsedJsonLd.parsed.length > 0,
  );
  const shapeGroups = groupByJsonLdShape(
    validatorTargets.map((work) => ({
      path: work.record.path,
      url: work.record.url,
      parsed: work.parsedJsonLd.parsed,
    })),
  );
  const shapeFile = (shapeHash) =>
    `json-ld/shapes/${String(shapeHash)
      .replace(/^sha256:/, "")
      .slice(0, 16)}.json`;
  const shapeResults = new Map();
  const shapeArtifacts = [];
  await mapLimit(shapeGroups, 1, async (group) => {
    const validationHtml = buildJsonLdValidationHtml(group.representative.parsed);
    const result = await validateWithSchemaOrg({ validationHtml, sshHost: validatorSsh });
    shapeResults.set(group.shapeHash, result);
    const memberUrls = group.members.map((member) => member.url);
    const rawFile = result.ok
      ? {
          ...result.response,
          ok: true,
          shapeHash: group.shapeHash,
          shape: group.shape,
          representativeUrl: group.representative.url,
          representativePath: group.representative.path,
          memberCount: memberUrls.length,
          members: memberUrls,
          httpStatus: result.httpStatus,
          attempts: result.attempts,
          transport: result.transport ?? validatorTransport,
          totalNumErrors: result.totalNumErrors,
          totalNumWarnings: result.totalNumWarnings,
          errors: result.errors,
        }
      : {
          ok: false,
          shapeHash: group.shapeHash,
          shape: group.shape,
          representativeUrl: group.representative.url,
          representativePath: group.representative.path,
          memberCount: memberUrls.length,
          members: memberUrls,
          error: result.error,
          endpoint: result.endpoint,
          attempts: result.attempts ?? null,
          transport: result.transport ?? validatorTransport,
        };
    const fileName = shapeFile(group.shapeHash);
    await writeOut(fileName, `${JSON.stringify(rawFile, null, 2)}\n`);
    shapeArtifacts.push({
      shapeHash: group.shapeHash,
      shape: group.shape,
      representativeUrl: group.representative.url,
      representativePath: group.representative.path,
      memberCount: memberUrls.length,
      members: memberUrls,
      validation: result.ok ? "validated" : "unmeasured",
      validatorErrors: result.ok ? result.totalNumErrors : null,
      warnings: result.ok ? result.totalNumWarnings : null,
      validatorError: result.ok ? null : result.error,
      httpStatus: result.ok ? result.httpStatus : null,
      attempts: result.attempts ?? null,
      transport: result.transport ?? validatorTransport,
      rawResponse: fileName,
    });
  });
  const shapeInfoByPath = new Map();
  for (const group of shapeGroups) {
    for (const member of group.members) {
      shapeInfoByPath.set(member.path, {
        group,
        result: shapeResults.get(group.shapeHash),
      });
    }
  }
  for (const work of works) {
    const record = work.record;
    if (record.status !== 200 || !work.parsedJsonLd) continue;
    const parsed = work.parsedJsonLd;
    if (record.jsonLdBlockCount === 0) {
      record.jsonLdValidation = "no-blocks";
      record.jsonLdErrors = null;
      record.jsonLdWarnings = null;
      continue;
    }
    if (parsed.parsed.length === 0) {
      record.jsonLdValidation = "parse-error";
      record.jsonLdErrors = parsed.parseErrors.length;
      record.jsonLdWarnings = null;
      continue;
    }
    const shapeInfo = shapeInfoByPath.get(record.path);
    const result = shapeInfo?.result;
    record.jsonLdShapeHash = shapeInfo?.group.shapeHash ?? null;
    record.jsonLdShapeRepresentative = shapeInfo?.group.representative.url ?? null;
    if (result?.ok) {
      record.jsonLdValidation = "validated";
      record.jsonLdValidatorErrors = result.totalNumErrors;
      record.jsonLdErrors = parsed.parseErrors.length + result.totalNumErrors;
      record.jsonLdWarnings = result.totalNumWarnings;
    } else {
      record.jsonLdValidation = "unmeasured";
      record.jsonLdErrors = parsed.parseErrors.length > 0 ? parsed.parseErrors.length : null;
      record.jsonLdWarnings = null;
      record.jsonLdValidatorError = result?.error ?? "validator did not run";
    }
  }
  const jsonLdSummary = {
    validator: "https://validator.schema.org/validate",
    validatorTransport,
    validatorCalls: shapeGroups.length,
    validatorHttpAttempts: shapeArtifacts.reduce(
      (sum, shape) => sum + (Number.isInteger(shape.attempts) ? shape.attempts : 0),
      0,
    ),
    shapes: shapeArtifacts,
    pages: works
      .filter((work) => work.record.status === 200)
      .map((work) => {
        const record = work.record;
        return {
          url: record.url,
          slug: slugs.get(record.path),
          blockCount: record.jsonLdBlockCount,
          types: record.jsonLdTypes,
          parseErrors: record.jsonLdParseErrors,
          validation: record.jsonLdValidation,
          validatorErrors: record.jsonLdValidatorErrors,
          warnings: record.jsonLdWarnings,
          validatorError: record.jsonLdValidatorError,
          shapeHash: record.jsonLdShapeHash,
          shapeRepresentative: record.jsonLdShapeRepresentative,
          missingTypes: record.jsonLdMissingTypes,
          missingFields: record.jsonLdMissingFields,
          visibilityFailures: record.jsonLdVisibilityFailures,
          unconsumedFields: record.jsonLdUnconsumedFields,
          rawResponse: record.jsonLdShapeHash ? shapeFile(record.jsonLdShapeHash) : null,
        };
      }),
  };
  await writeOut("json-ld/summary.json", `${JSON.stringify(jsonLdSummary, null, 2)}\n`);

  /* records + status matrix ------------------------------------------------ */
  await writeOut(
    "records.jsonl",
    records.map((record) => JSON.stringify(record)).join("\n") + "\n",
  );
  const matrixLines = [
    "url\tstatus\tfinalUrl\tredirectHops\tnoindex\ttitle\tcanonicalCount\tcanonicalStatus\tjsonLdErrors\trawTextLength\tttfbMs\tbytes",
  ];
  for (const record of records) {
    matrixLines.push(
      [
        record.url,
        record.status,
        record.finalUrl,
        record.redirectHops,
        record.noindex,
        record.title,
        record.canonicalCount,
        record.canonicalStatus,
        record.jsonLdErrors,
        record.rawTextLength,
        record.ttfbMs,
        record.bytes,
      ]
        .map(tsvCell)
        .join("\t"),
    );
  }
  await writeOut("status-matrix.tsv", `${matrixLines.join("\n")}\n`);

  /* unknown paths ----------------------------------------------------------- */
  const unknownResults = await mapLimit(unknownPaths, UNKNOWN_CONCURRENCY, async (path) => {
    const logicalUrl = absoluteUrl(siteOrigin, path);
    const response = await fetchRaw(toFetchUrl(logicalUrl, originCtx), {
      userAgent: AUDIT_UA,
      scratch,
    });
    if (!response.ok) {
      return {
        path,
        url: logicalUrl,
        status: null,
        noindex: null,
        soft404: null,
        location: null,
        error: response.error,
      };
    }
    const signals = extractPageSignals(response.body);
    const headerNoindex = hasNoindexDirective(response.headers["x-robots-tag"]);
    const noindex = signals.noindex || headerNoindex;
    const soft404 = response.status === 200 && signals.looksNotFound;
    let location = null;
    if (response.location) {
      try {
        location = toLogicalUrl(new URL(response.location, logicalUrl).href, originCtx);
      } catch {
        location = response.location;
      }
    }
    return {
      path,
      url: logicalUrl,
      status: response.status,
      noindex,
      soft404,
      location,
      error: null,
    };
  });
  const unknownPass = (item) =>
    item.status === 404 && item.noindex === true && item.soft404 !== true;
  const unknownLines = ["path\tstatus\tnoindex\tsoft404\tlocation\tpass"];
  for (const item of unknownResults) {
    unknownLines.push(
      [
        item.path,
        item.status,
        item.noindex,
        item.soft404,
        item.location,
        item.status === null ? "unmeasured" : unknownPass(item),
      ]
        .map(tsvCell)
        .join("\t"),
    );
  }
  await writeOut("unknown-paths.tsv", `${unknownLines.join("\n")}\n`);

  /* redirect expectations --------------------------------------------------- */
  const redirectResults = await mapLimit(redirectFixture.cases, 5, async (item) => {
    const sourceUrl = absoluteUrl(siteOrigin, item.source);
    const expectedTargetUrl = absoluteUrl(siteOrigin, item.target);
    const walk = await walkUrl(toFetchUrl(sourceUrl, originCtx), {
      userAgent: AUDIT_UA,
      scratch,
      maxHops: 6,
    });
    const chain = walk.chain.map((hop) => ({
      url: toLogicalUrl(hop.url, originCtx),
      status: hop.status,
      location: toLogicalUrl(hop.location, originCtx),
    }));
    const finalUrl = toLogicalUrl(walk.finalUrl, originCtx);
    const statuses = [...chain.map((hop) => hop.status), walk.finalStatus].filter((status) =>
      Number.isInteger(status),
    );
    if (!walk.ok) {
      return {
        kind: item.kind,
        source: item.source,
        expectedTarget: item.target,
        firstStatus: null,
        location: null,
        finalUrl: null,
        finalStatus: null,
        hops: chain.length,
        statuses,
        pass: false,
        unmeasured: true,
        error: walk.error,
        problems: [walk.error ?? "fetch failed"],
      };
    }
    const validation = validateRedirectCase({
      expectedTargetUrl,
      chain,
      finalUrl,
      finalStatus: walk.finalStatus,
    });
    return {
      kind: item.kind,
      source: item.source,
      expectedTarget: item.target,
      firstStatus: chain[0]?.status ?? walk.finalStatus,
      location: chain[0]?.location ?? null,
      finalUrl,
      finalStatus: walk.finalStatus,
      hops: chain.length,
      statuses,
      pass: validation.pass,
      unmeasured: false,
      error: null,
      problems: validation.problems,
    };
  });
  const redirectLines = [
    "source\tkind\tfirstStatus\tlocation\tfinalUrl\tfinalStatus\thops\texpectedTarget\tpass\tproblems",
  ];
  for (const item of redirectResults) {
    redirectLines.push(
      [
        item.source,
        item.kind,
        item.firstStatus,
        item.location,
        item.finalUrl,
        item.finalStatus,
        item.hops,
        item.expectedTarget,
        item.unmeasured ? "unmeasured" : item.pass,
        item.problems.join(" | "),
      ]
        .map(tsvCell)
        .join("\t"),
    );
  }
  await writeOut("redirects.tsv", `${redirectLines.join("\n")}\n`);

  /* observations for no-5xx ------------------------------------------------ */
  const statusObservations = [];
  const observe = (status, source) => {
    if (Number.isInteger(status)) statusObservations.push({ status, source });
  };
  observe(robotsContext.status, robotsUrl);
  for (const file of sitemapEvidence.files) observe(file.status, file.url);
  for (const [url, value] of extraFetches) observe(value.status, url);
  for (const record of records) {
    observe(record.status, record.url);
    for (const hop of record.redirectChain) observe(hop.status, hop.url);
    observe(record.canonicalStatus, record.canonical ?? record.url);
    observe(record.og.imageStatus, record.og.image ?? record.url);
    for (const entry of record.markdownAlternates ?? []) {
      observe(entry.status, entry.href ?? record.url);
    }
  }
  for (const item of unknownResults) observe(item.status, item.url);
  for (const item of redirectResults) {
    for (const status of item.statuses) observe(status, item.source);
  }

  /* G1–G5 ---------------------------------------------------------------- */
  const g1 = buildG1({
    records,
    urlSet,
    urlValidationErrors: urlValidation.errors,
    robots: robotsContext,
    sitemap: sitemapContext,
  });
  const g2 = buildG2({ records, urlSet, siteOrigin });
  const g3 = buildG3({
    records,
    unknownResults,
    redirectResults,
    recordsByUrl,
    sitemapEntries,
    extraFetches,
    sitemap: sitemapContext,
    statusObservations,
  });
  const g4 = buildG4({
    robots: robotsContext,
    sitemapEvidence,
    sitemapEntries,
    sitemapDiff,
    recordsByUrl,
    extraFetches,
    urlSet,
    siteOrigin,
    freshness,
  });
  const g5 = buildG5({ records, config });
  const technicalGates = [g1, g2, g3, g4, g5];
  const technicalPass = technicalGates.every((gate) => gate.result === "pass");
  const failedTechnical = technicalGates
    .filter((gate) => gate.result !== "pass")
    .map((gate) => `${gate.id}:${gate.result}`);

  /* G6 ------------------------------------------------------------------ */
  let g6;
  let cwvInfo = null;
  const cwvConfig = config.cwv ?? {};
  const thresholds = { lcpMs: 2500, tbtMs: 200, cls: 0.1, ...(cwvConfig.thresholds ?? {}) };
  const runsPerUrl = cwvConfig.runsPerUrl ?? 5;
  const formFactor = cwvConfig.formFactor ?? "mobile";
  if (skipCwv) {
    g6 = buildG6Skipped("skipped by --skip-cwv (development only; final gate must not skip)");
  } else if (!technicalPass && !explicitContinue) {
    g6 = buildG6Skipped(`not run: earlier technical gate failed (${failedTechnical.join(", ")})`);
  } else if (cwvPaths.length === 0) {
    g6 = buildG6Skipped("no representative CWV URLs selected in the indexable set");
  } else {
    const urlEntries = cwvPaths.map((path) => {
      const logical = absoluteUrl(siteOrigin, path);
      return { url: logical, fetchUrl: toFetchUrl(logical, originCtx) };
    });
    log(
      `G6 lab CWV: ${urlEntries.length} URL(s) x ${runsPerUrl} ${formFactor} runs via LHCI ${lhciInfo.version}`,
    );
    const runResult = await runLabCwv({
      urlEntries,
      outDir,
      runsPerUrl,
      formFactor,
      thresholds,
      log,
    });
    g6 = buildG6({ runResult, thresholds, runsPerUrl });
    cwvInfo = runResult.ok
      ? { ...runResult.summary, log: "lhci/collect.log", config: "lhci/lighthouserc.json" }
      : {
          error: runResult.error,
          plan: runResult.plan,
          log: "lhci/collect.log",
          config: "lhci/lighthouserc.json",
        };
  }

  /* G7 ------------------------------------------------------------------ */
  let g7;
  let botSummary = null;
  if (!technicalPass && !continueOnFail) {
    g7 = buildG7Skipped(`not run: earlier technical gate failed (${failedTechnical.join(", ")})`);
  } else {
    const manifestStatus = botManifestStatus(bots, runDate);
    const representativeLogical = cwvPaths.map((path) => absoluteUrl(siteOrigin, path));
    let fetchSummary;
    if (representativeLogical.length === 0) {
      fetchSummary = {
        performed: false,
        reason: "no representative URLs selected for citation bot fetch",
      };
    } else {
      const botResults = await mapLimit(bots.citation, 4, async (bot, index) => {
        const results = await mapLimit(representativeLogical, 4, async (logicalUrl) => {
          const fetchUrl = toFetchUrl(logicalUrl, originCtx);
          const walk = await walkUrl(fetchUrl, {
            userAgent: bot.userAgent,
            scratch,
            maxHops: 5,
          });
          const chain = walk.chain.map((hop) => ({
            url: toLogicalUrl(hop.url, originCtx),
            status: hop.status,
            location: toLogicalUrl(hop.location, originCtx),
          }));
          const finalUrl = toLogicalUrl(walk.finalUrl, originCtx);
          if (!walk.ok) {
            return {
              url: logicalUrl,
              fetchUrl,
              status: null,
              finalUrl: null,
              redirects: chain.length,
              rawTextLength: null,
              challengeDetected: null,
              challengeReasons: [],
              pass: false,
              unmeasured: true,
              error: walk.error,
            };
          }
          const signals = extractPageSignals(walk.finalBody);
          const challenge = detectChallenge({
            status: walk.finalStatus,
            headers: walk.finalHeaders,
            html: walk.finalBody,
          });
          const pass =
            walk.finalStatus === 200 &&
            chain.length === 0 &&
            finalUrl === logicalUrl &&
            signals.rawTextLength > 0 &&
            !challenge.challenge;
          const result = {
            url: logicalUrl,
            fetchUrl,
            status: walk.finalStatus,
            finalUrl,
            redirects: chain.length,
            contentType: walk.contentType ?? walk.finalHeaders["content-type"] ?? null,
            bytes: walk.bytes,
            rawTextLength: signals.rawTextLength,
            challengeDetected: challenge.challenge,
            challengeReasons: challenge.reasons,
            bodySha256: sha256Hex(walk.finalBody),
            pass,
            unmeasured: false,
            error: null,
          };
          if (!pass) result.bodyExcerpt = signals.rawText.slice(0, 200);
          return result;
        });
        const passCount = results.filter((result) => result.pass).length;
        log(
          `G7 bot fetch: ${index + 1}/${bots.citation.length} ${bot.name} (${passCount}/${results.length} pass)`,
        );
        return { name: bot.name, token: bot.token, source: bot.source, results };
      });
      fetchSummary = {
        performed: true,
        representativeUrls: representativeLogical,
        bots: botResults,
      };
      for (const bot of botResults) {
        const slug = slugifyPath(bot.token.toLowerCase());
        await writeOut(`bots/${slug}.json`, `${JSON.stringify(bot, null, 2)}\n`);
      }
      botSummary = {
        manifest: {
          path: relativeToRepo(botsFile),
          reviewedAt: bots.reviewedAt,
          nextReviewAt: bots.nextReviewAt,
          reviewIntervalDays: bots.reviewIntervalDays,
        },
        representativeUrls: representativeLogical,
        citation: botResults,
        training: bots.training.map((bot) => ({
          name: bot.name,
          token: bot.token,
          fetched: false,
        })),
      };
      await writeOut("bots/summary.json", `${JSON.stringify(botSummary, null, 2)}\n`);
    }
    g7 = buildG7({ bots, manifestStatus, robots: robotsContext, urlSet, fetchSummary });
  }

  const gates = [g1, g2, g3, g4, g5, g6, g7];
  const verdict = computeVerdict(gates);

  /* set-diff.txt ---------------------------------------------------------- */
  const non200 = records.filter((record) => record.status !== null && record.status !== 200);
  const fetchErrors = records.filter((record) => record.status === null);
  const redirected = records.filter((record) => record.redirectChain.length > 0);
  const noindexMembers = records.filter((record) => record.noindex === true);
  const robotsViolations =
    g1.checks.find((check) => check.name === "robots-allows-indexable")?.violations ?? [];
  const setLines = [
    `# site origin: ${siteOrigin}`,
    `# fetch origin: ${fetchOrigin}`,
    `# indexable set: ${urlSet.urls.length} URLs, ${indexableSetHash}`,
    `# robots.txt: ${robotsContext.status === null ? "unmeasured" : robotsContext.status}${
      robotsPresent
        ? " (parsed)"
        : robotsContext.status === 404
          ? " (absent; treated as allow)"
          : ""
    }`,
    `# members non-200: ${non200.length}`,
    `# members fetch-error: ${fetchErrors.length}`,
    `# members redirected: ${redirected.length}`,
    `# members noindex: ${noindexMembers.length}`,
    `# robots disallow violations: ${robotsViolations.length}`,
    `# sitemap extra URLs: ${sitemapDiff.extra.length}`,
    ...non200.map((record) => `non-200\t${record.url}\t${record.status}`),
    ...fetchErrors.map((record) => `fetch-error\t${record.url}\t${record.fetchError ?? "unknown"}`),
    ...redirected.map((record) => `redirect\t${record.url}\t${record.redirectHops}`),
    ...noindexMembers.map((record) => `noindex\t${record.url}`),
    ...robotsViolations.map((item) => `robots-disallow\t${item.path}\t${item.reason}`),
    ...sitemapDiff.extra.map((url) => `sitemap-extra\t${url}`),
  ];
  await writeOut("set-diff.txt", `${setLines.join("\n")}\n`);

  /* artifacts + summary --------------------------------------------------- */
  const hasSitemapFile = sitemapEvidence.files.some(
    (file) => file.file === "sitemap.xml" && file.status === 200,
  );
  if (!hasSitemapFile) await writeOut("sitemap.xml", "");
  const commandLine = buildCommandLine(relativeToRepo(fileURLToPath(import.meta.url)), rawArgs);
  const outLabel = relativeToRepo(outDir);
  const artifacts = [
    "run.json",
    "records.jsonl",
    "status-matrix.tsv",
    "robots.txt",
    "robots.evidence.json",
    "sitemap.xml",
    "sitemap.evidence.json",
    "sitemap-diff.txt",
    "set-diff.txt",
    "unknown-paths.tsv",
    "redirects.tsv",
    "json-ld/summary.json",
    "summary.json",
    "summary.txt",
  ];
  if (sitemapEvidence.files.length > 1) artifacts.push("sitemaps/");
  if (shapeGroups.length > 0) artifacts.push("json-ld/shapes/");
  if (botSummary) artifacts.push("bots/summary.json", "bots/");
  if (cwvInfo) artifacts.push("lhci/lighthouserc.json", "lhci/collect.log");
  if (cwvInfo && !cwvInfo.error) artifacts.push("lhci/summary.json", "lhci/lhr/");
  if (baseline) artifacts.push("baseline.txt");

  const lagging = {
    fieldCwv: {
      result: "unmeasured",
      reportOnly: true,
      reason:
        "no CrUX API key or RUM collector configured; field p75 is report-only and never a launch gate",
    },
    gsc: {
      result: "unmeasured",
      reportOnly: true,
      reason: "no Search Console credentials; lagging metrics are never a launch gate",
    },
  };

  const limitations = [
    "Field CWV p75 (LCP/INP/CLS): unmeasured — no CrUX API key or RUM collector; report-only, not a launch gate. Next step: query CrUX for representative URLs after the pre-registered 14-day window.",
    "GSC indexing/impressions/clicks: unmeasured — no Search Console credentials; lagging only, never a launch gate.",
    "Citation-bot fetch (G7) covers the representative CWV URL list for each declared citation UA, not every indexable URL; training bots are listed but intentionally not fetched.",
    `Schema validation calls validator.schema.org once per distinct normalized JSON-LD shape (types + field structure, scalar values ignored) on one representative URL with backoff retries (transport: ${validatorTransport}), and maps the result to every shape member; local parse, required-type, required-field, visibility and consumed-field checks still run on every page. Validator failures are recorded as unmeasured, never pass.`,
    "Visible-value checking requires JSON-LD name/headline/description/alternateName strings to appear in raw body text; JSON-LD descriptions must be page-visible copy.",
    `Sitemap freshness compares sitemap lastmod/Last-Modified against 2x the configured revalidate interval (${revalidateSeconds ?? "unset"}s; ${config.revalidateSecondsBasis ?? "config.json"}).`,
    `robots.txt: ${
      robotsContext.status === null
        ? "unmeasured"
        : robotsContext.status === 404
          ? "404 (absent; treated as allow-all per verifier contract)"
          : `${robotsContext.status}${robotsPresent ? " (parsed)" : ""}`
    }.`,
    "llms.txt and per-route Markdown endpoints are outside G1–G7 except the target-contract link rel=alternate type=text/markdown check in G2.",
    "Redirect expectations use trailing-slash source paths matching current exported directories; the removed ai-chat cases cover both slashless and trailing-slash forms.",
    "Production sitemap freshness uses the Last-Modified header; local static serving has no Last-Modified header, so gate.mjs passes --static-dir to fall back to the built sitemap file mtime.",
  ];
  if (g6.result === "unmeasured") {
    limitations.unshift(`Lab CWV (G6): unmeasured — ${g6.checks[0]?.detail ?? "not run"}.`);
  }
  if (!urlSet.requireHreflang) {
    limitations.push(
      "URL set is single-locale (requireHreflang=false): hreflang alternates, markdown alternate links and sitemap xhtml:link alternates are not required by this set; the target set enables them.",
    );
  }

  const finishedAt = formatRunId(new Date());
  const toolsForReport = {
    node: tools.node,
    curl: tools.curl,
    lhci: tools.lhci,
    lhciSource: tools.lhciSource,
  };
  const summaryText = renderSummaryText({
    runId,
    siteOrigin,
    fetchOrigin,
    urlSetPath: relativeToRepo(urlsFile),
    urlSet,
    indexableSetHash,
    mode: baseline ? "baseline" : reportOnly ? "report-only" : "gate",
    commandLine,
    outLabel,
    verdict,
    gates,
    records,
    lagging,
    artifacts,
  });
  await writeOut("summary.txt", summaryText);

  const summaryJson = {
    runId,
    generatedAt: finishedAt,
    mode: baseline ? "baseline" : reportOnly ? "report-only" : "gate",
    siteOrigin,
    fetchOrigin,
    indexableSetHash,
    urlSet: { path: relativeToRepo(urlsFile), name: urlSet.name, count: urlSet.urls.length },
    verdict,
    gates: gates.map((gate) => ({
      id: gate.id,
      name: gate.name,
      result: gate.result,
      evidence: gate.evidence,
      checks: gate.checks.map((check) => ({
        name: check.name,
        result: check.result,
        detail: check.detail,
        ...(check.violationCount !== undefined ? { violationCount: check.violationCount } : {}),
        ...(check.unmeasuredCount !== undefined ? { unmeasuredCount: check.unmeasuredCount } : {}),
        ...(check.violations !== undefined ? { violations: check.violations } : {}),
        ...(check.unmeasured !== undefined ? { unmeasured: check.unmeasured } : {}),
      })),
    })),
    lagging,
    limitations,
    artifacts,
    schemaValidator: tools.schemaValidator,
    cwv: cwvInfo,
    bots: botSummary
      ? {
          manifest: botSummary.manifest,
          representativeUrls: botSummary.representativeUrls,
          citation: botSummary.citation.map((bot) => ({
            name: bot.name,
            token: bot.token,
            passes: bot.results.filter((result) => result.pass).length,
            total: bot.results.length,
            unmeasured: bot.results.filter((result) => result.unmeasured).length,
          })),
          training: botSummary.training,
        }
      : null,
  };
  await writeOut("summary.json", `${JSON.stringify(summaryJson, null, 2)}\n`);

  const runJson = {
    runId,
    startedAt: runId,
    finishedAt,
    siteOrigin,
    fetchOrigin,
    indexableSetHash,
    userAgent: AUDIT_UA,
    sampleSeed: SAMPLE_SEED,
    botUAs: {
      citation: bots.citation.map((bot) => bot.userAgent),
      training: bots.training.map((bot) => bot.userAgent),
    },
    botTokens: {
      citation: bots.citation.map((bot) => bot.token),
      training: bots.training.map((bot) => bot.token),
    },
    botManifest: {
      path: relativeToRepo(botsFile),
      reviewedAt: bots.reviewedAt,
      nextReviewAt: bots.nextReviewAt,
    },
    tools: toolsForReport,
    urlSet: { path: relativeToRepo(urlsFile), name: urlSet.name, count: urlSet.urls.length },
    mode: baseline ? "baseline" : reportOnly ? "report-only" : "gate",
    options: { skipCwv, continueOnFail: explicitContinue, revalidateSeconds },
    cwvUrls: cwvPaths,
    schemaValidator: tools.schemaValidator,
    verdict,
  };
  await writeOut("run.json", `${JSON.stringify(runJson, null, 2)}\n`);

  if (baseline) {
    const baselineText = renderBaselineNotes({
      commandLine,
      runId,
      siteOrigin,
      fetchOrigin,
      urlSetPath: relativeToRepo(urlsFile),
      urlSet,
      indexableSetHash,
      userAgent: AUDIT_UA,
      tools: toolsForReport,
      verdict,
      gates,
      limitations,
      artifacts,
    });
    await writeOut("baseline.txt", baselineText);
  }

  log("");
  log(
    `SEO audit — ${siteOrigin} (fetch ${fetchOrigin}) — ${urlSet.name} ${urlSet.urls.length} URLs — ${indexableSetHash}`,
  );
  for (const gate of gates) log(formatGateLine(gate));
  for (const gate of gates) {
    for (const check of gate.checks) {
      if (check.result !== "pass") {
        log(`  ${gate.id} ${check.name} [${check.result}]: ${check.detail}`);
      }
    }
  }
  log("Field CWV p75: unmeasured (report-only; not a launch gate)");
  log(`Verdict: ${verdict}`);
  log(`Artifacts: ${outLabel}`);
  return exitCodeForVerdict(verdict, { reportOnly });
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(`seo audit: ${error.message}`);
    process.exitCode = 2;
  });
