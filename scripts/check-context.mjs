#!/usr/bin/env node
/**
 * Agent-context gate. Fails when:
 *   - AGENTS.md grows past its byte budget or CLAUDE.md stops importing it
 *   - AGENTS.md or README.md stops linking the docs map
 *   - docs/README.md misses a repository doc (orphan) or a relative markdown link breaks
 *   - a repository script is named by no other scanned file (dead script; substring match over
 *     the working tree, including untracked files)
 *   - a transition names `transform` (also `_transform`), which Tailwind v4 does not emit for
 *     scale/translate/rotate
 *   - a class expression pairs `transition-colors` with opacity, translate, scale or rotate
 *     utilities, which `transition-colors` does not animate; disabled, aria-disabled and
 *     data-disabled states are exempt
 *   - app or component source uses a `*-primitive-*` utility instead of a semantic token
 *   - app or component source uses a raw typography utility (named or arbitrary font weight or
 *     family, leading, tracking, raw text size or arbitrary length, or a raw typography
 *     arbitrary property) instead of a bdesign role utility
 *   - a component file using data-[starting-style] lacks the reduced-motion neutralisers
 *     (file-level presence check, not per element)
 *   - docs/architecture/index.html is stale against its generator
 *
 * Reads only the repo; no git required.
 */
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const AGENTS_BUDGET = 5000; // bytes; always-loaded context is paid on every turn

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

const errors = [];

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

const files = walk(ROOT);
const mdFiles = files.filter((file) => file.endsWith(".md"));

/* Entry layer -------------------------------------------------------------- */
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
      errors.push(`orphan doc: ${rel} is not linked from ${map} — add it to the map or delete it`);
    }
  }
}

/* Dead scripts ------------------------------------------------------------- */
const TEXT_EXT = new Set([".mjs", ".js", ".ts", ".tsx", ".json", ".yml", ".yaml", ".md", ".css"]);
const textFiles = files.filter(
  (file) => TEXT_EXT.has(extname(file)) && !toRel(file).endsWith("pnpm-lock.yaml"),
);
const textByRel = new Map(textFiles.map((file) => [toRel(file), readFileSync(file, "utf8")]));
const scripts = files
  .map(toRel)
  .filter(
    (rel) =>
      /^(?:scripts|apps\/docs\/scripts|packages\/(?:tokens|react)\/scripts)\/.*\.mjs$/.test(rel) ||
      /^docs\/architecture\/[^/]+\.mjs$/.test(rel),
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
    errors.push(`dead script: ${rel} is named by no other scanned file — wire it in or delete it`);
  }
}

/* Tailwind v4 motion rules ------------------------------------------------- */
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
const TRANSITION_ARBITRARY = /transition-\[([^\]]*)\]/g;
const PRIMITIVE_UTILITY = /\b(?:bg|text|border|ring|outline|fill|stroke)-primitive-/;
const stripComments = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

/* Color-only transition conflicts -----------------------------------------
 * `transition-colors` animates color properties only; pairing it with
 * opacity/translate/scale/rotate state utilities leaves the state change
 * snapping. The scan follows constants and cn()/className expressions so a
 * shared transition constant cannot hide the mismatch. */
const CLASS_CALLS = new Set(["cn", "clsx", "classnames", "twJoin", "twMerge"]);
const STATE_UTILITY = /^(?:opacity|translate|scale|rotate)(?:-|$)/;

function matchingBracket(source, open) {
  const pairs = { "(": ")", "[": "]", "{": "}" };
  const close = pairs[source[open]];
  if (!close) return -1;
  let depth = 0;
  let quote = null;
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === source[open]) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevel(source, delimiterLength) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    else if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
    else if (depth === 0) {
      const length = delimiterLength(source, i);
      if (length > 0) {
        parts.push(source.slice(start, i));
        i += length - 1;
        start = i + 1;
      }
    }
  }
  parts.push(source.slice(start));
  return parts;
}

function findTopLevelTernary(source) {
  let depth = 0;
  let quote = null;
  let question = -1;
  let pending = 0;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") {
      depth += 1;
      continue;
    }
    if (ch === ")" || ch === "]" || ch === "}") {
      depth -= 1;
      continue;
    }
    if (depth !== 0) continue;
    if (ch === "?") {
      if (source[i + 1] === "?") {
        i += 1;
        continue;
      }
      if (source[i + 1] === ".") continue;
      if (question === -1) question = i;
      pending += 1;
    } else if (ch === ":" && question !== -1) {
      pending -= 1;
      if (pending === 0) return { question, colon: i };
    }
  }
  return null;
}

function readString(source, start) {
  const quote = source[start];
  let value = "";
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      value += source[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (ch === quote) return { value, end: i + 1 };
    value += ch;
    i += 1;
  }
  return { value, end: i };
}

function readTemplate(source, start) {
  const parts = [];
  let buffer = "";
  let i = start + 1;
  while (i < source.length) {
    const ch = source[i];
    if (ch === "\\") {
      buffer += source[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (ch === "`") {
      if (buffer) parts.push({ text: buffer });
      return { parts, end: i + 1 };
    }
    if (ch === "$" && source[i + 1] === "{") {
      if (buffer) parts.push({ text: buffer });
      buffer = "";
      const close = matchingBracket(source, i + 1);
      if (close === -1) return { parts, end: source.length };
      parts.push({ expression: source.slice(i + 2, close) });
      i = close + 1;
      continue;
    }
    buffer += ch;
    i += 1;
  }
  if (buffer) parts.push({ text: buffer });
  return { parts, end: i };
}

function readClassConstants(code) {
  const constants = new Map();
  const pattern =
    /\bconst\s+([A-Za-z_$][\w$]*)\s*(?::\s*string\s*)?=\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`)/g;
  let match;
  while ((match = pattern.exec(code))) {
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    constants.set(match[1], value.replace(/\\(.)/g, "$1"));
  }
  for (let pass = 0; pass < 4; pass += 1) {
    let changed = false;
    for (const [name, value] of constants) {
      const expanded = value.replace(/\$\{([A-Za-z_$][\w$]*)\}/g, (whole, ref) =>
        ref === name ? whole : (constants.get(ref) ?? whole),
      );
      if (expanded !== value) {
        constants.set(name, expanded);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return constants;
}

function disabledCondition(condition) {
  const text = condition.trim();
  if (!/disabled/i.test(text)) return false;
  if (/^!/.test(text)) return false;
  return !/===?\s*false\b|\bfalse\s*===?/.test(text);
}

function classTokens(source, constants, disabled = false) {
  const text = source.trim();
  if (!text) return [];
  const ternary = findTopLevelTernary(text);
  if (ternary) {
    const condition = text.slice(0, ternary.question);
    return [
      ...classTokens(
        text.slice(ternary.question + 1, ternary.colon),
        constants,
        disabled || disabledCondition(condition),
      ),
      ...classTokens(text.slice(ternary.colon + 1), constants, disabled),
    ];
  }
  const andParts = splitTopLevel(text, (s, i) => (s.startsWith("&&", i) ? 2 : 0));
  if (andParts.length > 1) {
    let gated = disabled;
    const tokens = [];
    for (let index = 0; index < andParts.length; index += 1) {
      tokens.push(...classTokens(andParts[index], constants, gated));
      if (index < andParts.length - 1 && disabledCondition(andParts[index])) gated = true;
    }
    return tokens;
  }
  const orParts = splitTopLevel(text, (s, i) => (s.startsWith("||", i) ? 2 : 0));
  if (orParts.length > 1) {
    return orParts.flatMap((part) => classTokens(part, constants, disabled));
  }

  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      const { value, end } = readString(text, i);
      if (!disabled) tokens.push(...value.split(/\s+/).filter(Boolean));
      i = end;
    } else if (ch === "`") {
      const { parts, end } = readTemplate(text, i);
      for (const part of parts) {
        if (part.text !== undefined) {
          if (!disabled) tokens.push(...part.text.split(/\s+/).filter(Boolean));
        } else {
          tokens.push(...classTokens(part.expression, constants, disabled));
        }
      }
      i = end;
    } else if (ch === "(") {
      const close = matchingBracket(text, i);
      if (close === -1) i += 1;
      else {
        tokens.push(...classTokens(text.slice(i + 1, close), constants, disabled));
        i = close + 1;
      }
    } else if (/[A-Za-z_$]/.test(ch)) {
      let end = i + 1;
      while (end < text.length && /[\w$]/.test(text[end])) end += 1;
      const name = text.slice(i, end);
      let before = i - 1;
      while (before >= 0 && /\s/.test(text[before])) before -= 1;
      const isProperty = before >= 0 && text[before] === ".";
      let next = end;
      while (next < text.length && /\s/.test(text[next])) next += 1;
      if (!isProperty && CLASS_CALLS.has(name) && text[next] === "(") {
        const close = matchingBracket(text, next);
        if (close === -1) i = end;
        else {
          const args = splitTopLevel(text.slice(next + 1, close), (s, k) => (s[k] === "," ? 1 : 0));
          for (const arg of args) tokens.push(...classTokens(arg, constants, disabled));
          i = close + 1;
        }
      } else {
        const constant = constants.get(name);
        if (!isProperty && constant !== undefined && !disabled) {
          tokens.push(...constant.split(/\s+/).filter(Boolean));
        }
        i = end;
      }
    } else {
      i += 1;
    }
  }
  return tokens;
}

function splitVariants(token) {
  const variants = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i += 1) {
    const ch = token[i];
    if (ch === "[" || ch === "(") depth += 1;
    else if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) {
      variants.push(token.slice(start, i));
      start = i + 1;
    }
  }
  return { variants, base: token.slice(start) };
}

function transitionColorConflict(tokens) {
  if (!tokens.some((token) => splitVariants(token).base === "transition-colors")) return null;
  for (const token of tokens) {
    const { variants, base } = splitVariants(token);
    if (!STATE_UTILITY.test(base.replace(/^-/, ""))) continue;
    if (variants.some((variant) => /disabled/i.test(variant))) continue;
    return token;
  }
  return null;
}

function colorTransitionConflicts(code) {
  const constants = readClassConstants(code);
  const groups = [];
  const callPattern = new RegExp(`\\b(?:${[...CLASS_CALLS].join("|")})\\s*\\(`, "g");
  let match;
  while ((match = callPattern.exec(code))) {
    const open = match.index + match[0].length - 1;
    const close = matchingBracket(code, open);
    if (close === -1) continue;
    const args = splitTopLevel(code.slice(open + 1, close), (s, i) => (s[i] === "," ? 1 : 0));
    groups.push(args.flatMap((arg) => classTokens(arg, constants)));
  }
  const attrPattern = /\bclassName\s*=\s*/g;
  while ((match = attrPattern.exec(code))) {
    let i = attrPattern.lastIndex;
    while (i < code.length && /\s/.test(code[i])) i += 1;
    if (code[i] === '"' || code[i] === "'") {
      const { value, end } = readString(code, i);
      groups.push(value.split(/\s+/).filter(Boolean));
      attrPattern.lastIndex = end;
    } else if (code[i] === "{") {
      const close = matchingBracket(code, i);
      if (close !== -1) {
        groups.push(classTokens(code.slice(i + 1, close), constants));
        attrPattern.lastIndex = close + 1;
      }
    }
  }
  return groups.map(transitionColorConflict).filter(Boolean);
}

/* Raw typography utilities ------------------------------------------------ *
 * `DESIGN.md` Typography is consumed through role utilities (`text-<role>`)
 * plus `font-sans` / `font-mono` for family choice. Named or arbitrary font
 * weights/families, leading, tracking, raw font sizes, arbitrary text lengths
 * and raw typography arbitrary properties are rejected.
 * Exceptions: `leading-trim` is a text-box CSS property rather than a
 * line-height utility, and arbitrary text values that are explicitly colors
 * (`text-[color:...]`, raw color literals) belong to the color contract, not
 * size. Untyped arbitrary text values such as `text-[var(--size)]` are
 * rejected as sizes; write colors with an explicit `color:` hint. */
const RAW_FONT_UTILITY =
  /^(?:font-(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)|font-\[.+\]|font-\(.+\))$/;
const RAW_TEXT_SIZE = /^text-(?:xs|sm|base|lg|xl|[2-9]xl)(?:\/\S+)?$/;
const ARBITRARY_TEXT_VALUE = /^text-\[([^\]]+)\](?:\/\S+)?$/;
const ARBITRARY_TEXT_VARIABLE = /^text-\(.+\)(?:\/\S+)?$/;
const ARBITRARY_COLOR = /^(?:color:|#|(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|color-mix)\()/i;
const RAW_TYPOGRAPHY_PROPERTY =
  /^\[(?:font-weight|font-family|font-size|line-height|letter-spacing):[^\]]+\]$/;

function isRawTypography(base) {
  if (RAW_FONT_UTILITY.test(base)) return true;
  if (/^leading-.+$/.test(base) && base !== "leading-trim") return true;
  if (/^tracking-.+$/.test(base)) return true;
  if (RAW_TEXT_SIZE.test(base) || ARBITRARY_TEXT_VARIABLE.test(base)) return true;
  const arbitraryText = base.match(ARBITRARY_TEXT_VALUE);
  if (arbitraryText && !ARBITRARY_COLOR.test(arbitraryText[1])) return true;
  return RAW_TYPOGRAPHY_PROPERTY.test(base);
}
const stripCommentsKeepingLines = (code) =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

function rawTypographyOffences(rel, code) {
  const offences = [];
  const lines = stripCommentsKeepingLines(code).split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const seen = new Set();
    for (const piece of lines[index].split(/[\s"'`]+/)) {
      const token = piece.replace(/^[.(]+/, "").replace(/[,;:{}]+$/, "");
      if (!token || seen.has(token)) continue;
      const base = splitVariants(token).base.replace(/^!|!$/g, "");
      if (!isRawTypography(base)) continue;
      seen.add(token);
      offences.push(
        `${rel}:${index + 1}: raw typography utility "${token}" — use a bdesign role utility (text-<role>)`,
      );
    }
  }
  return offences;
}

for (const file of files) {
  const rel = toRel(file);
  if (GENERATED.has(rel) || !SOURCE_ROOTS.some((root) => rel.startsWith(root))) continue;
  if (!/\.(?:tsx?|css)$/.test(rel)) continue;
  const source = readFileSync(file, "utf8");
  const code = stripComments(source);
  const bad = [...code.matchAll(TRANSITION_ARBITRARY)].find((m) =>
    m[1].split(/[\s,_]+/).includes("transform"),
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
}

for (const file of files) {
  const rel = toRel(file);
  if (!rel.startsWith("packages/react/src/components/") || !rel.endsWith(".tsx")) continue;
  if (rel.endsWith(".demo.tsx") || rel.endsWith(".test.tsx")) continue;
  const code = readFileSync(file, "utf8");
  if (!code.includes("data-[starting-style]:")) continue;
  const missing = [];
  if (!code.includes("motion-reduce:transition-none"))
    missing.push("motion-reduce:transition-none");
  if (!code.includes("motion-reduce:data-[starting-style]:")) {
    missing.push("motion-reduce:data-[starting-style]:");
  }
  if (missing.length > 0) {
    errors.push(`${rel}: uses data-[starting-style] without ${missing.join(" and ")}`);
  }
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

/* Report ------------------------------------------------------------------- */
if (errors.length > 0) {
  console.error(`context check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `context check passed: AGENTS.md ${agentsBytes}/${AGENTS_BUDGET} bytes, ${mdFiles.length} markdown files linked, ` +
    `${scripts.length} scripts referenced, motion, typography and architecture rules fresh`,
);
