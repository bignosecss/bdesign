#!/usr/bin/env node
/**
 * Agent-context gate. Fails when:
 *   - AGENTS.md grows past its byte budget or CLAUDE.md stops importing it
 *   - AGENTS.md or README.md stops linking the docs map
 *   - docs/README.md misses a repository doc (orphan) or a relative markdown link breaks
 *   - a repository script is named by no other scanned file (dead script; substring match over
 *     the working tree, including untracked files)
 *   - README.md or README.zh-CN.md stops linking every component's docs route
 *   - a template docs component list (either locale) drifts from the components imported from
 *     `@pterosaurscannotfly/bdesign-react` in that template's source
 *   - a scanned `.css` source file uses a `*-primitive-*` utility instead of a semantic token
 *   - a transition in a scanned `.css` source file names `transform` (also `_transform`), which
 *     Tailwind v4 does not emit for scale/translate/rotate
 *   - a `.css` source file pairs `transition-colors` with opacity, translate, scale or rotate
 *     utilities, which `transition-colors` does not animate; disabled, aria-disabled and
 *     data-disabled states are exempt
 *   - a scanned `.css` source file uses a raw typography utility (named or arbitrary font weight
 *     or family, leading, tracking, raw text size, arbitrary length, a line-height modifier on a
 *     role utility such as `text-body-md/6`, or a raw typography arbitrary property such as
 *     `[font:700_14px_sans]`) instead of a bdesign role utility; color opacity
 *     (`text-content-primary/80`), explicit color values (`text-[color:...]`,
 *     `text-(color:...)`, raw color literals) and `leading-trim` stay allowed
 *   - a scanned `.css` file declares raw typography (`font`, `font-family`, `font-size`,
 *     `font-weight`, `line-height`, `letter-spacing`) with a literal or numeric value instead of
 *     `var(...)` or a CSS-wide keyword (`inherit`, `initial`, `unset`, `revert`, `revert-layer`)
 *   - docs/architecture/index.html is stale against its generator
 *
 * TS/TSX source rules (primitive utilities, raw typography utilities and literal inline style
 * typography, transition-property correctness and the reduced-motion contract) are enforced by
 * the repo-local ESLint plugin in `tools/eslint-plugin-bdesign/` through `pnpm lint`; the
 * classifiers live in its `lib/tailwind.mjs` and are shared with the `.css` scans here.
 *
 * CSS files are scanned both for utility tokens (e.g. `@apply`) and for raw typography
 * declarations. CSS comments are stripped block-only (`//` sequences such as
 * `url(//host/file.png)` stay intact), and quoted CSS strings are masked before the utility
 * scan, so `content: "text-sm"` is not read as a class; unquoted CSS identifiers or URLs that
 * spell a rejected utility name still match the lexical scan. `@font-face` blocks go through
 * the same declaration scan without dedicated URL/format checks.
 *
 * Reads only the repo; no git required.
 */
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CSS_VAR_VALUE,
  CSS_WIDE_KEYWORD,
  PRIMITIVE_UTILITY,
  TRANSITION_ARBITRARY,
  colorTransitionConflicts,
  extractRawTypographyTokens,
  stripComments,
} from "../tools/eslint-plugin-bdesign/lib/tailwind.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const AGENTS_BUDGET = 3500; // bytes; always-loaded context is paid on every turn

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".turbo",
  ".agents",
  ".claude",
  "node_modules",
  "out",
  "dist",
  "coverage",
  "playwright-report",
  "test-results",
  "exports",
]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const toRel = (file) => relative(ROOT, file).split(sep).join("/");
const read = (rel) => readFileSync(join(ROOT, rel), "utf8");

/* README + template coverage helpers -------------------------------------- */
export function exportedValueNames(source) {
  const names = new Set();
  for (const match of source.matchAll(
    /\bexport\s+(?:async\s+)?(?:function|const|let|var|class|enum)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    names.add(match[1]);
  }
  for (const match of source.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    for (const raw of match[1].split(",")) {
      let part = raw.trim();
      if (!part || /^type\s+/.test(part)) continue;
      part = part.replace(/^type\s+/, "");
      const aliased = part.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
      if (aliased) names.add(aliased[2]);
      else if (/^[A-Za-z_$][\w$]*$/.test(part)) names.add(part);
    }
  }
  return names;
}

export function namedImportsFromModule(source, moduleName) {
  const escaped = moduleName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `import\\s+(type\\s+)?\\{([\\s\\S]*?)\\}\\s*from\\s*["']${escaped}["']`,
    "g",
  );
  const names = new Set();
  for (const match of source.matchAll(pattern)) {
    if (match[1]) continue;
    for (const raw of match[2].split(",")) {
      let part = raw.trim();
      if (!part || /^type\s+/.test(part)) continue;
      part = part.replace(/^type\s+/, "");
      const imported = part.split(/\s+as\s+/)[0].trim();
      if (/^[A-Za-z_$][\w$]*$/.test(imported)) names.add(imported);
    }
  }
  return names;
}

function registryEntriesFromSource(source) {
  const start = "export const registry: RegistryEntry[] = ";
  const end = "\n\nexport const categories:";
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex);
  if (startIndex === -1 || endIndex === -1) return null;
  try {
    return JSON.parse(
      source
        .slice(startIndex + start.length, endIndex)
        .trim()
        .replace(/;$/, ""),
    );
  } catch {
    return null;
  }
}

/* Markdown links + orphan docs -------------------------------------------- */
function linkTargets(content) {
  const body = content.replace(/^```[\s\S]*?^```/gm, "");
  const targets = [];
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = re.exec(body))) targets.push(match[1]);
  // Raw HTML media in markdown (<img src>, <source srcset>) is checked as well.
  for (const media of body.matchAll(/\b(?:src|srcset)="([^"]+)"/g)) {
    for (const candidate of media[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) targets.push(url);
    }
  }
  return targets;
}

function resolveLink(fromRel, target) {
  let value = target.trim().replace(/^<|>$/g, "");
  if (!value || value.startsWith("#") || value.startsWith("/")) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null;
  value = value.split("#")[0].split("?")[0];
  if (!value) return null;
  return toRel(resolve(dirname(join(ROOT, fromRel)), value));
}

const SOURCE_ROOTS = [
  "packages/react/src/",
  "apps/docs/app/",
  "apps/docs/components/",
  "apps/docs/lib/",
];
const GENERATED = new Set([
  "apps/docs/lib/registry.ts",
  "apps/docs/lib/demo-map.ts",
  "apps/docs/lib/pattern-registry.ts",
]);

/* CSS scanning helpers ---------------------------------------------------- *
 * CSS has no `//` comments: stripping them would swallow the rest of a line
 * after `url(//host/...)` and hide a following `@apply`. Only block comments
 * are removed (preserving newlines); quoted strings are masked for the utility
 * token scan so `content: "text-sm"` is prose, not a class. */
function stripCssBlockComments(css) {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let end = i + 1;
      while (end < css.length) {
        if (css[end] === "\\") {
          end += 2;
          continue;
        }
        if (css[end] === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      out += css.slice(i, end);
      i = end;
      continue;
    }
    if (ch === "/" && css[i + 1] === "*") {
      const close = css.indexOf("*/", i + 2);
      const end = close === -1 ? css.length : close + 2;
      out += css.slice(i, end).replace(/[^\n]/g, " ");
      i = end;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function maskCssStrings(css) {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let end = i + 1;
      while (end < css.length) {
        if (css[end] === "\\") {
          end += 2;
          continue;
        }
        if (css[end] === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      out += css.slice(i, end).replace(/[^\n]/g, " ");
      i = end;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function cssUtilityTypographyOffences(rel, css) {
  const cleaned = maskCssStrings(stripCssBlockComments(css));
  return extractRawTypographyTokens(cleaned, 1, 0).map(
    ({ token, line }) =>
      `${rel}:${line}: raw typography utility "${token}" — use a bdesign role utility (text-<role>)`,
  );
}

/* CSS declaration typography ---------------------------------------------- *
 * A `.css` file must consume typography through role variables (`var(--text-...)`)
 * or CSS-wide keywords. Comments are masked with spaces so line numbers hold. */
const TYPOGRAPHY_CSS_PROPERTIES = new Set([
  "font",
  "font-family",
  "font-size",
  "font-weight",
  "line-height",
  "letter-spacing",
]);

function skipCssString(source, index) {
  const quote = source[index];
  let i = index + 1;
  while (i < source.length) {
    if (source[i] === "\\") {
      i += 2;
      continue;
    }
    if (source[i] === quote) return i + 1;
    i += 1;
  }
  return i;
}

function skipCssPrelude(source, start, stops) {
  let i = start;
  let parens = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      i = skipCssString(source, i);
      continue;
    }
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "(") parens += 1;
    else if (ch === ")") parens = Math.max(0, parens - 1);
    else if (parens === 0 && stops.includes(ch)) return i;
    i += 1;
  }
  return i;
}

function lineNumberAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source[i] === "\n") line += 1;
  }
  return line;
}

export function cssTypographyOffences(rel, css) {
  const source = stripCssBlockComments(css);
  const offences = [];
  const checkDeclaration = (property, rawValue, index) => {
    if (!TYPOGRAPHY_CSS_PROPERTIES.has(property)) return;
    const normalized = rawValue.replace(/\s+/g, " ").trim();
    const value = normalized.replace(/\s*!important\s*$/i, "").trim();
    if (!value) return;
    if (CSS_WIDE_KEYWORD.test(value) || CSS_VAR_VALUE.test(value)) return;
    offences.push(
      `${rel}:${lineNumberAt(source, index)}: raw typography declaration "${property}: ${normalized}" — use a role variable (var(--text-<role>...)) or inherit`,
    );
  };
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === "}") {
      i += 1;
      continue;
    }
    if (ch === ";" || ch === "{") {
      i += 1;
      continue;
    }
    if (ch === "@") {
      const stop = skipCssPrelude(source, i, "{;}");
      i = stop + (source[stop] ? 1 : 0);
      continue;
    }
    if (/[A-Za-z_-]/.test(ch)) {
      let end = i + 1;
      while (end < source.length && /[\w-]/.test(source[end])) end += 1;
      let colon = end;
      while (colon < source.length && /\s/.test(source[colon])) colon += 1;
      if (source[colon] === ":") {
        const valueStart = colon + 1;
        const stop = skipCssPrelude(source, valueStart, "{;}");
        if (source[stop] !== "{") {
          checkDeclaration(source.slice(i, end).toLowerCase(), source.slice(valueStart, stop), i);
          i = stop + (source[stop] ? 1 : 0);
          continue;
        }
        // A colon followed by `{` is a pseudo-class selector (e.g. `a:hover {`), not a declaration.
        i = stop + 1;
        continue;
      }
      const stop = skipCssPrelude(source, end, "{;}");
      i = stop + (source[stop] ? 1 : 0);
      continue;
    }
    const stop = skipCssPrelude(source, i, "{;}");
    i = stop + (source[stop] ? 1 : 0);
  }
  return offences;
}

export function rawTypographyOffences(rel, source) {
  if (/\.css$/i.test(rel)) return cssUtilityTypographyOffences(rel, source);
  return [];
}

/* Per-file CSS source rules ------------------------------------------------ *
 * The TS/TSX equivalents live in the ESLint plugin; `verify:edit` uses this
 * function for changed `.css` files so the edit loop catches the same CSS
 * rules without scanning the whole repository. */
export function sourceRuleOffences(rel, source) {
  if (!/\.css$/i.test(rel)) return [];
  if (GENERATED.has(rel) || !SOURCE_ROOTS.some((root) => rel.startsWith(root))) return [];
  const errors = [];
  const code = stripComments(source);
  const bad = [...code.matchAll(TRANSITION_ARBITRARY)].find((match) =>
    match[1].split(/[\s,_]+/).includes("transform"),
  );
  if (bad) {
    errors.push(
      `${rel}: "${bad[0]}" transitions transform, which Tailwind v4 never emits for scale/translate/rotate`,
    );
  }
  const primitive = code.match(PRIMITIVE_UTILITY);
  if (primitive) {
    errors.push(`${rel}: primitive utility "${primitive[0]}" — use a semantic or component token`);
  }
  for (const offending of new Set(colorTransitionConflicts(code))) {
    errors.push(
      `${rel}: transition-colors combined with state utility "${offending}" — transition colors only; use the property-specific transition`,
    );
  }
  errors.push(...rawTypographyOffences(rel, source));
  errors.push(...cssTypographyOffences(rel, source));
  return errors;
}

/* Gate -------------------------------------------------------------------- */
export function checkContext() {
  const errors = [];
  const files = walk(ROOT);
  const mdFiles = files.filter((file) => file.endsWith(".md"));

  /* Entry layer ------------------------------------------------------------ */
  const agents = read("AGENTS.md");
  const agentsBytes = Buffer.byteLength(agents);
  if (!/@AGENTS\.md/.test(read("CLAUDE.md"))) {
    errors.push("CLAUDE.md must import @AGENTS.md");
  }
  if (agentsBytes > AGENTS_BUDGET) {
    errors.push(
      `AGENTS.md is ${agentsBytes} bytes (budget ${AGENTS_BUDGET}) — move detail to docs/README.md or a gate`,
    );
  }

  /* Markdown links + orphan docs ------------------------------------------ */
  const map = "docs/README.md";
  const linkedFromMap = new Set();

  for (const file of mdFiles) {
    const rel = toRel(file);
    for (const target of linkTargets(readFileSync(file, "utf8"))) {
      const resolved = resolveLink(rel, target);
      if (!resolved) continue;
      if (!existsSync(join(ROOT, resolved))) {
        errors.push(`${rel}: broken relative link "${target}"`);
      } else if (rel === map) {
        linkedFromMap.add(resolved);
      }
    }
  }

  if (!existsSync(join(ROOT, map))) {
    errors.push(`${map} is missing — it is the single documentation map`);
  } else {
    for (const entry of ["AGENTS.md", "README.md"]) {
      const linksMap = linkTargets(read(entry))
        .map((target) => resolveLink(entry, target))
        .includes(map);
      if (!linksMap) errors.push(`${entry} must link the documentation map at ${map}`);
    }
    for (const file of mdFiles) {
      const rel = toRel(file);
      if (rel === map) continue;
      if (rel.startsWith(".changeset/")) continue; // Changesets tooling owns these
      if (basename(rel) === "AGENTS.md" || basename(rel) === "CLAUDE.md") continue; // harness-discovered
      if (!linkedFromMap.has(rel)) {
        errors.push(
          `orphan doc: ${rel} is not linked from ${map} — add it to the map or delete it`,
        );
      }
    }
  }

  /* README component tables + template docs component lists --------------- */
  const registrySource = existsSync(join(ROOT, "apps/docs/lib/registry.ts"))
    ? read("apps/docs/lib/registry.ts")
    : "";
  const registryEntries = registryEntriesFromSource(registrySource);
  if (!registryEntries) {
    errors.push("could not parse registry entries from apps/docs/lib/registry.ts");
  } else {
    const componentSlugs = new Set(registryEntries.map((entry) => entry.slug));
    for (const readme of [
      { file: "README.md", zh: false },
      { file: "README.zh-CN.md", zh: true },
    ]) {
      if (!existsSync(join(ROOT, readme.file))) {
        errors.push(`${readme.file} is missing`);
        continue;
      }
      const source = read(readme.file);
      const pattern = new RegExp(
        `https://bdesign\\.bignose\\.xyz/${readme.zh ? "zh/" : ""}docs/components/([a-z0-9-]+)/`,
        "g",
      );
      const linked = new Set([...source.matchAll(pattern)].map((match) => match[1]));
      for (const entry of registryEntries) {
        if (!linked.has(entry.slug)) {
          errors.push(
            `${readme.file}: component table is missing ${entry.name} (/${readme.zh ? "zh/" : ""}docs/components/${entry.slug}/)`,
          );
        }
      }
    }

    const componentExports = new Map();
    const conflicted = new Set();
    for (const entry of registryEntries) {
      const dir = join(ROOT, "packages/react/src/components", entry.name);
      const sources = [`${entry.name}.tsx`, "index.ts"]
        .map((name) => join(dir, name))
        .filter((file) => existsSync(file))
        .map((file) => readFileSync(file, "utf8"));
      for (const source of sources) {
        for (const symbol of exportedValueNames(source)) {
          if (conflicted.has(symbol)) continue;
          const existing = componentExports.get(symbol);
          if (existing && existing !== entry.slug) {
            componentExports.delete(symbol);
            conflicted.add(symbol);
          } else {
            componentExports.set(symbol, entry.slug);
          }
        }
      }
    }

    const templateRoot = join(ROOT, "templates/ai-chat/src");
    const usedSlugs = new Set();
    if (!existsSync(templateRoot)) {
      errors.push("templates/ai-chat/src is missing");
    } else {
      for (const file of walk(templateRoot)) {
        const rel = toRel(file);
        if (!/\.(?:ts|tsx)$/.test(rel) || /\.test\.tsx?$/.test(rel)) continue;
        if (rel.includes("/test/")) continue;
        for (const symbol of namedImportsFromModule(
          readFileSync(file, "utf8"),
          "@pterosaurscannotfly/bdesign-react",
        )) {
          const slug = componentExports.get(symbol);
          if (!slug) {
            errors.push(
              `template ai-chat: ${rel} imports "${symbol}" from @pterosaurscannotfly/bdesign-react, which maps to no component`,
            );
          } else {
            usedSlugs.add(slug);
          }
        }
      }
    }

    for (const locale of ["en", "zh-CN"]) {
      const manifestPath = `apps/docs/content/${locale}/templates.json`;
      if (!existsSync(join(ROOT, manifestPath))) {
        errors.push(`${manifestPath} is missing`);
        continue;
      }
      let manifest;
      try {
        manifest = JSON.parse(read(manifestPath));
      } catch (error) {
        errors.push(`${manifestPath}: invalid JSON (${error.message})`);
        continue;
      }
      const listed = manifest?.preview?.components;
      if (!Array.isArray(listed)) {
        errors.push(`${manifestPath}: preview.components must be an array`);
        continue;
      }
      const listedSet = new Set();
      for (const slug of listed) {
        if (listedSet.has(slug)) {
          errors.push(`${manifestPath}: preview.components repeats "${slug}"`);
        }
        listedSet.add(slug);
        if (!componentSlugs.has(slug)) {
          errors.push(`${manifestPath}: preview.components has unknown component "${slug}"`);
        }
      }
      for (const slug of usedSlugs) {
        if (!listedSet.has(slug)) {
          errors.push(
            `${manifestPath}: preview.components is missing "${slug}", imported by templates/ai-chat`,
          );
        }
      }
      for (const slug of listedSet) {
        if (!usedSlugs.has(slug)) {
          errors.push(
            `${manifestPath}: preview.components lists "${slug}", not imported by templates/ai-chat`,
          );
        }
      }
    }
  }

  /* Dead scripts ------------------------------------------------------------ */
  const TEXT_EXT = new Set([".mjs", ".js", ".ts", ".tsx", ".json", ".yml", ".yaml", ".md", ".css"]);
  const textFiles = files.filter(
    (file) => TEXT_EXT.has(extname(file)) && !toRel(file).endsWith("pnpm-lock.yaml"),
  );
  const textByRel = new Map(textFiles.map((file) => [toRel(file), readFileSync(file, "utf8")]));
  const scripts = files
    .map(toRel)
    .filter(
      (rel) =>
        /^(?:scripts|apps\/docs\/scripts|packages\/(?:tokens|react)\/scripts)\/.*\.mjs$/.test(
          rel,
        ) || /^docs\/architecture\/[^/]+\.mjs$/.test(rel),
    );

  for (const rel of scripts) {
    const name = basename(rel);
    let referenced = false;
    for (const [other, content] of textByRel) {
      if (other !== rel && content.includes(name)) {
        referenced = true;
        break;
      }
    }
    if (!referenced) {
      errors.push(
        `dead script: ${rel} is named by no other scanned file — wire it in or delete it`,
      );
    }
  }

  /* Source rules (CSS; TS/TSX rules live in the ESLint plugin) -------------- */
  for (const file of files) {
    const rel = toRel(file);
    if (!rel.endsWith(".css")) continue;
    if (GENERATED.has(rel) || !SOURCE_ROOTS.some((root) => rel.startsWith(root))) continue;
    errors.push(...sourceRuleOffences(rel, readFileSync(file, "utf8")));
  }

  /* Generated architecture page --------------------------------------------- */
  const pageCheck = spawnSync(
    process.execPath,
    [join(ROOT, "docs/architecture/build-page.mjs"), "--check"],
    {
      encoding: "utf8",
    },
  );
  if (pageCheck.status !== 0) {
    errors.push(
      `docs/architecture/index.html is stale — run \`node docs/architecture/build-page.mjs\` (${(
        pageCheck.stderr || ""
      ).trim()})`,
    );
  }

  return { errors, agentsBytes, mdFiles, scripts };
}

/* Report ------------------------------------------------------------------- */
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, agentsBytes, mdFiles, scripts } = checkContext();
  if (errors.length > 0) {
    console.error(`context check failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.log(
    `context check passed: AGENTS.md ${agentsBytes}/${AGENTS_BUDGET} bytes, ${mdFiles.length} markdown files linked, ` +
      `${scripts.length} scripts referenced, README and template component coverage fresh, ` +
      `CSS source rules and architecture fresh`,
  );
}
