#!/usr/bin/env node
/**
 * Docs gate:
 *   - the generated registry is fresh
 *   - the shadcn registry passes official schema, graph, dependency, and style validation
 *   - no raw colors in docs source or CSS; brand SVGs under app/ may use hexes only when every
 *     hex is a current value in tokens.json, so a palette change without a favicon update fails
 *   - the removed `bd-breakout` utility never returns to docs source or CSS; every docs section
 *     stays in the single reading column
 *   - lib/nav.ts conversationPaths matches every category "Conversation" component slug in
 *     lib/registry.ts in both directions
 *   - every literal internal link in TSX, navigation tables and the READMEs resolves to a route
 *     derived from the app tree (route groups removed) expanded with the component registry and
 *     the foundation slugs in lib/nav.ts
 *   - every page under app/(docs)/docs/resources is listed in lib/nav.ts resources and every
 *     resources entry has a page
 *   - every `pnpm <name>` command in the AGENTS.md Commands table exists in root
 *     package.json scripts
 *   - Pagefind scope markers stay on the docs shell and chrome and out of (marketing)
 *
 * Reads the repository; writes nothing. Fails when the registry is stale, a raw color appears,
 * `bd-breakout` reappears, a link or README site URL has no route, the route tree cannot be
 * derived (missing dynamic page, unsupported dynamic route, zero component/foundation slugs), a
 * resource page and lib/nav.ts resources disagree, an AGENTS.md Commands command has no
 * root script, or a Pagefind scope marker is missing or misplaced.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP_DIR = join(HERE, "..");
const REPO_DIR = join(APP_DIR, "../..");

const errors = [];
const rel = (file) => relative(APP_DIR, file).split(sep).join("/");

/* 1. Registry freshness ---------------------------------------------------- */
const registryCheck = spawnSync("node", [join(HERE, "gen-registry.mjs"), "--check"], {
  cwd: APP_DIR,
  encoding: "utf8",
});
if (registryCheck.status !== 0) {
  errors.push(registryCheck.stderr.trim() || "registry is stale");
}

const shadcnRegistryCheck = spawnSync("node", [join(HERE, "gen-shadcn-registry.mjs"), "--check"], {
  cwd: APP_DIR,
  encoding: "utf8",
});
if (shadcnRegistryCheck.status !== 0) {
  errors.push(shadcnRegistryCheck.stderr.trim() || "shadcn registry check failed");
}

/* 2. Raw colors ------------------------------------------------------------ */
const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\()/;
const ROOTS = ["app", "components", "lib"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const files = ROOTS.flatMap((root) =>
  existsSync(join(APP_DIR, root)) ? walk(join(APP_DIR, root)) : [],
);
for (const file of files.filter((path) => /\.(?:tsx?|css)$/.test(path))) {
  // Generated registry data mirrors meta.json, including documented counter-examples
  // that intentionally show a raw color as the wrong thing to do.
  if (file.endsWith("lib/registry.ts")) continue;
  const source = readFileSync(file, "utf8");
  const match = source.match(RAW_COLOR);
  if (match) {
    errors.push(`${rel(file)}: raw color "${match[0]}" — use a token`);
  }
}

/* 2b. Single reading column ------------------------------------------------ */
for (const file of files.filter((path) => /\.(?:tsx?|css)$/.test(path))) {
  if (readFileSync(file, "utf8").includes("bd-breakout")) {
    errors.push(
      `${rel(file)}: bd-breakout is removed — docs sections stay in the single 48rem reading column`,
    );
  }
}

const TOKENS_PATH = join(APP_DIR, "../../packages/tokens/src/tokens.json");
const tokenHexes = new Set();
if (existsSync(TOKENS_PATH)) {
  const tokens = JSON.parse(readFileSync(TOKENS_PATH, "utf8"));
  for (const mode of ["light", "dark"]) {
    for (const entry of Object.values(tokens.colors?.[mode] ?? {})) {
      if (typeof entry?.hex === "string") tokenHexes.add(entry.hex.toLowerCase());
    }
  }
  for (const entry of Object.values(tokens.colors?.palette ?? {})) {
    if (typeof entry?.hex === "string") tokenHexes.add(entry.hex.toLowerCase());
  }
}
const brandDir = join(REPO_DIR, "docs/brand");
const brandSvgs = existsSync(brandDir)
  ? walk(brandDir).filter((path) => path.endsWith(".svg"))
  : [];
for (const file of [...files.filter((path) => path.endsWith(".svg")), ...brandSvgs]) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    if (!tokenHexes.has(match[0].toLowerCase())) {
      errors.push(
        `${rel(file)}: raw color "${match[0]}" is not a current token value — regenerate the brand asset from tokens.json`,
      );
    }
  }
}

/* 3. Routes derived from the app tree -------------------------------------- */
const navSource = readFileSync(join(APP_DIR, "lib/nav.ts"), "utf8");
const registrySource = readFileSync(join(APP_DIR, "lib/registry.ts"), "utf8");

const foundationsBlock =
  navSource.match(/export const foundations = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
const foundationSlugs = [...foundationsBlock.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
if (foundationSlugs.length === 0) {
  errors.push("could not read foundation slugs from lib/nav.ts");
}

const componentSlugs = [...registrySource.matchAll(/"slug": "([^"]+)"/g)].map((m) => m[1]);
if (componentSlugs.length === 0) {
  errors.push("could not read component slugs from lib/registry.ts");
}

const registryStart = "export const registry: RegistryEntry[] = ";
const registryEnd = "\n\nexport const categories:";
const registryStartIndex = registrySource.indexOf(registryStart);
const registryEndIndex = registrySource.indexOf(registryEnd, registryStartIndex);
let registryEntries = [];
if (registryStartIndex === -1 || registryEndIndex === -1) {
  errors.push("could not parse registry entries from lib/registry.ts");
} else {
  try {
    const raw = registrySource
      .slice(registryStartIndex + registryStart.length, registryEndIndex)
      .trim()
      .replace(/;$/, "");
    registryEntries = JSON.parse(raw);
  } catch (error) {
    errors.push(`could not parse registry entries from lib/registry.ts (${error.message})`);
  }
}
const conversationSlugs = registryEntries
  .filter((entry) => entry.category === "Conversation")
  .map((entry) => entry.slug);

const conversationBlock = navSource.match(/const conversationPaths = \[([\s\S]*?)\];/)?.[1] ?? "";
const conversationPathSlugs = [...conversationBlock.matchAll(/"\/docs\/components\/([^"]+)"/g)].map(
  (match) => match[1],
);
if (conversationPathSlugs.length === 0) {
  errors.push("could not read conversationPaths from lib/nav.ts");
}
const navConversation = new Set(conversationPathSlugs);
const registryConversation = new Set(conversationSlugs);
for (const slug of registryConversation) {
  if (!navConversation.has(slug)) {
    errors.push(
      `lib/nav.ts conversationPaths is missing Conversation component "${slug}" from lib/registry.ts`,
    );
  }
}
for (const slug of navConversation) {
  if (!registryConversation.has(slug)) {
    errors.push(
      `lib/nav.ts conversationPaths lists "${slug}" which is not a category "Conversation" component in lib/registry.ts`,
    );
  }
}

const APP_ROUTES_DIR = join(APP_DIR, "app");
const pageFiles = existsSync(APP_ROUTES_DIR)
  ? walk(APP_ROUTES_DIR).filter((file) => file.endsWith(`${sep}page.tsx`))
  : [];

function routeTemplate(file) {
  const segments = relative(APP_ROUTES_DIR, file)
    .split(sep)
    .join("/")
    .replace(/\/?page\.tsx$/, "")
    .split("/")
    .filter(Boolean)
    .filter((segment) => !/^\(.+\)$/.test(segment));
  return segments.length === 0 ? "/" : `/${segments.join("/")}`;
}

const DYNAMIC_ROUTES = new Map([
  ["/docs/components/[slug]", componentSlugs],
  ["/docs/foundations/[slug]", foundationSlugs],
]);
const seenTemplates = new Set(pageFiles.map(routeTemplate));
const routes = new Set();

for (const file of pageFiles) {
  const template = routeTemplate(file);
  if (DYNAMIC_ROUTES.has(template)) {
    for (const value of DYNAMIC_ROUTES.get(template)) {
      routes.add(template.replace("[slug]", value));
    }
    continue;
  }
  if (/\[[^\]]+\]/.test(template)) {
    errors.push(`${rel(file)}: dynamic route ${template} is not expanded by check-docs.mjs`);
    continue;
  }
  routes.add(template);
}

for (const template of DYNAMIC_ROUTES.keys()) {
  if (!seenTemplates.has(template)) {
    errors.push(`missing dynamic page for ${template}: expected app${template}/page.tsx`);
  }
}
if (!routes.has("/") || !routes.has("/docs")) {
  errors.push("derived route set is missing / or /docs — the app directory changed unexpectedly");
}

/* 4. Internal links -------------------------------------------------------- */
function normalizeHref(rawHref) {
  const withoutHash = rawHref.split("#")[0].split("?")[0];
  return withoutHash.replace(/\/$/, "") || "/";
}

const ASSET_EXTENSION =
  /\.(?:avif|css|gif|ico|jpe?g|js|json|mp4|png|svg|txt|vtt|webm|webp|woff2?|xml)$/i;

function checkLink(rawHref, file, kind) {
  if (!rawHref.startsWith("/")) return;
  const withoutHash = rawHref.split("#")[0].split("?")[0];
  if (rawHref.startsWith("/_next") || rawHref.startsWith("/pagefind")) return;
  if (ASSET_EXTENSION.test(withoutHash)) return;
  const normalized = normalizeHref(rawHref);
  if (!routes.has(normalized)) {
    errors.push(`${rel(file)}: ${kind} "${rawHref}" has no route`);
  }
}

const NAV_CONSTS = new Map(
  [...navSource.matchAll(/export const (\w+)\s*=\s*"([^"]*)"/g)].map((match) => [
    match[1],
    match[2],
  ]),
);

const NAV_FILE = join(APP_DIR, "lib/nav.ts");
for (const value of NAV_CONSTS.values()) {
  if (value.startsWith("/")) checkLink(value, NAV_FILE, "constant");
}

function resolveTemplateStart(rawHref) {
  let resolved = rawHref;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = resolved.replace(/^\$\{(\w+)\}/, (whole, name) => NAV_CONSTS.get(name) ?? whole);
    if (next === resolved) break;
    resolved = next;
  }
  return resolved;
}

function checkTemplateHref(rawHref, file) {
  const resolved = resolveTemplateStart(rawHref);
  if (resolved.startsWith("${")) {
    errors.push(`${rel(file)}: dynamic link "${rawHref}" starts with an unknown interpolation`);
    return;
  }
  if (!resolved.startsWith("/")) return;
  const interpolation = resolved.indexOf("${");
  if (interpolation === -1) {
    checkLink(resolved, file, "link");
    return;
  }
  const prefix = resolved.slice(0, interpolation);
  if (prefix && ![...routes].some((route) => route.startsWith(prefix))) {
    errors.push(`${rel(file)}: dynamic link prefix "${prefix}" matches no route`);
  }
}

for (const file of files.filter((path) => path.endsWith(".tsx"))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/href="(\/[^"]*)"/g)) checkLink(match[1], file, "link");
  for (const match of source.matchAll(/href='(\/[^']*)'/g)) checkLink(match[1], file, "link");
  for (const match of source.matchAll(/href=\{`([^`]*)`\}/g)) checkTemplateHref(match[1], file);
}

for (const navFile of ["lib/nav.ts", "lib/docs-nav.ts"]) {
  const file = join(APP_DIR, navFile);
  if (!existsSync(file)) continue;
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/(?:href|url):\s*"(\/[^"]*)"/g)) {
    checkLink(match[1], file, "route");
  }
  for (const match of source.matchAll(/(?:href|url):\s*`([^`]*)`/g)) {
    checkTemplateHref(match[1], file);
  }
}

/* Route literals and templates returned from helpers (for example tokenHref, buildWithHref)
   are not href props. */
for (const file of files.filter((path) => /\.tsx?$/.test(path))) {
  if (file.endsWith("lib/registry.ts") || file.endsWith("lib/pattern-registry.ts")) continue;
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/"(\/docs[^"]*)"/g)) {
    const normalized = normalizeHref(match[1]);
    const isRoute = routes.has(normalized);
    const isPrefix = [...routes].some((route) => route.startsWith(`${normalized}/`));
    if (!isRoute && !isPrefix) {
      errors.push(`${rel(file)}: route string "${match[1]}" has no route`);
    }
  }
  for (const match of source.matchAll(/`(\/docs[^`]*)`/g)) {
    checkTemplateHref(match[1], file);
  }
}

/* 4b. Resources navigation completeness ------------------------------------ */
const RESOURCES_DIR = join(APP_DIR, "app/(docs)/docs/resources");
const resourcePageFiles = existsSync(RESOURCES_DIR)
  ? walk(RESOURCES_DIR).filter((file) => basename(file) === "page.tsx")
  : [];
const resourceRouteFor = (file) => {
  const segments = relative(RESOURCES_DIR, dirname(file)).split(sep).filter(Boolean);
  return segments.length === 0 ? "/docs/resources" : `/docs/resources/${segments.join("/")}`;
};
const resourceRoutesByPage = new Map(
  resourcePageFiles
    .map((file) => [resourceRouteFor(file), file])
    .sort((a, b) => a[0].localeCompare(b[0])),
);
const resourcesBlock = navSource.match(/export const resources = \[([\s\S]*?)\] as const;/)?.[1];
if (resourcesBlock === undefined) {
  errors.push("could not parse resources from lib/nav.ts");
} else {
  const navResources = [...resourcesBlock.matchAll(/href:\s*"(\/docs\/resources[^"]*)"/g)].map(
    (match) => match[1],
  );
  if (navResources.length === 0) {
    errors.push("lib/nav.ts resources lists no entries");
  }
  const seenResourceHrefs = new Set();
  for (const href of navResources) {
    if (seenResourceHrefs.has(href)) {
      errors.push(`lib/nav.ts resources lists "${href}" more than once`);
    }
    seenResourceHrefs.add(href);
    if (!resourceRoutesByPage.has(href)) {
      errors.push(
        `lib/nav.ts resources entry "${href}" has no page under app/(docs)/docs/resources/`,
      );
    }
  }
  for (const [route, file] of resourceRoutesByPage) {
    if (!seenResourceHrefs.has(route)) {
      errors.push(
        `${rel(file)}: resources page route "${route}" is missing from lib/nav.ts resources`,
      );
    }
  }
}

/* 4c. AGENTS.md Commands exist in root package.json ------------------------ */
const rootPackagePath = join(REPO_DIR, "package.json");
const rootScripts = new Set();
if (!existsSync(rootPackagePath)) {
  errors.push("root package.json is missing");
} else {
  try {
    const rootPackage = JSON.parse(readFileSync(rootPackagePath, "utf8"));
    for (const name of Object.keys(rootPackage.scripts ?? {})) rootScripts.add(name);
  } catch (error) {
    errors.push(`could not parse root package.json (${error.message})`);
  }
}
const agentsFile = join(REPO_DIR, "AGENTS.md");
if (!existsSync(agentsFile)) {
  errors.push("AGENTS.md is missing");
} else {
  const agentsSource = readFileSync(agentsFile, "utf8");
  const commandsHeading = agentsSource.match(/^## Commands[ \t]*$/m);
  if (!commandsHeading) {
    errors.push("AGENTS.md is missing the ## Commands table");
  } else {
    const afterHeading = agentsSource.slice(commandsHeading.index + commandsHeading[0].length);
    const nextHeading = afterHeading.search(/^## /m);
    const commandsSection = nextHeading === -1 ? afterHeading : afterHeading.slice(0, nextHeading);
    const tableLines = commandsSection
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith("|"));
    if (tableLines.length === 0) {
      errors.push("AGENTS.md ## Commands section has no Markdown table");
    } else if (!/^\|[\s:|-]+\|$/.test(tableLines[1] ?? "")) {
      errors.push("AGENTS.md ## Commands table is missing its header separator row");
    } else {
      const commandRows = tableLines.slice(2);
      if (commandRows.length === 0) {
        errors.push("AGENTS.md ## Commands table lists no commands");
      }
      for (const line of commandRows) {
        const commandMatch = line.match(/^\|\s*`([^`]+)`\s*\|/);
        if (!commandMatch) {
          errors.push(
            `AGENTS.md Commands row "${line}" must start with a backticked command, e.g. | \`pnpm check\` | ... |`,
          );
          continue;
        }
        const raw = commandMatch[1];
        const match = raw.match(/^pnpm ([\w:.-]+)$/);
        if (!match) {
          errors.push(`AGENTS.md Commands entry "${raw}" must be a bare "pnpm <script>" command`);
          continue;
        }
        const command = match[1];
        if (!rootScripts.has(command)) {
          errors.push(
            `AGENTS.md Commands lists "pnpm ${command}" but root package.json has no "${command}" script`,
          );
        }
      }
    }
  }
}

for (const readme of ["README.md", "README.zh-CN.md"]) {
  const file = join(REPO_DIR, readme);
  if (!existsSync(file)) {
    errors.push(`${readme} is missing`);
    continue;
  }
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/https:\/\/bdesign\.bignose\.xyz(?:\/([^)\s"<>]*))?/g)) {
    const tail = (match[1] ?? "").replace(/[.,;:]$/, "");
    if (!tail || /\.[a-z0-9]+$/i.test(tail)) continue;
    const normalized = normalizeHref(`/${tail}`);
    if (!routes.has(normalized)) {
      errors.push(`${readme}: site link "${match[0]}" has no route`);
    }
  }
}

/* 5. Pagefind scope -------------------------------------------------------- */
const docsShellPath = join(APP_DIR, "components/docs-shell.tsx");
if (
  !existsSync(docsShellPath) ||
  !readFileSync(docsShellPath, "utf8").includes("data-pagefind-body")
) {
  errors.push("components/docs-shell.tsx: missing data-pagefind-body on the docs content wrapper");
}
for (const chrome of [
  "components/site-header.tsx",
  "components/site-footer.tsx",
  "components/sidebar.tsx",
]) {
  const file = join(APP_DIR, chrome);
  if (!existsSync(file) || !readFileSync(file, "utf8").includes("data-pagefind-ignore")) {
    errors.push(`${chrome}: missing data-pagefind-ignore`);
  }
}
const marketingDir = join(APP_DIR, "app/(marketing)");
if (existsSync(marketingDir)) {
  for (const file of walk(marketingDir).filter((path) => path.endsWith(".tsx"))) {
    if (readFileSync(file, "utf8").includes("data-pagefind-body")) {
      errors.push(`${rel(file)}: marketing pages must not render data-pagefind-body`);
    }
  }
}

/* Report ------------------------------------------------------------------- */
if (errors.length > 0) {
  console.error(`docs check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const scanned = files.filter((path) => /\.(?:tsx?|css|svg)$/.test(path)).length + brandSvgs.length;
console.log(
  `docs check passed: registry fresh, ${scanned} files free of raw colors and the removed ` +
    `bd-breakout utility (brand SVGs use token values), ${routes.size} routes derived and links ` +
    `resolve, resources nav complete, AGENTS.md commands exist, Pagefind scope intact`,
);
